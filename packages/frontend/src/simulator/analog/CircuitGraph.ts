/**
 * @file CircuitGraph.ts
 * @description
 * Circuit graph representation that builds the netlist from circuit design.
 * Converts component connections into MNA-compatible format.
 * 
 * Key concepts:
 * - Net: A set of connected nodes (all have the same voltage)
 * - Node: Each component pin that belongs to a net
 * - Branch: A component that connects two nets
 */

import { ComponentStamp } from './MNASolver';

/**
 * Parse resistance value from various formats.
 * The AI sometimes puts "1kΩ" in label instead of using attrs.value.
 * This function handles multiple sources and unit formats.
 * 
 * @param comp - The component to extract resistance from
 * @returns Resistance value in ohms (default: 1000Ω)
 */
function parseResistanceValue(comp: SimComponent): number {
    // Debug: log what we have available
    console.log(`[CircuitGraph] Parsing resistance for ${comp.id}:`, {
        'attrs.value': comp.attrs?.value,
        'attrs.label': comp.attrs?.label,
        'all attrs': comp.attrs
    });

    // Try multiple sources in order of preference
    const sources = [
        comp.attrs?.value,
        (comp.attrs as any)?.attributes?.value,
        comp.attrs?.label,
    ];

    for (const source of sources) {
        if (source !== undefined && source !== null) {
            const parsed = parseResistanceString(String(source));
            if (parsed > 0) {
                console.log(`[CircuitGraph] Found resistance ${parsed}Ω from source: "${source}"`);
                return parsed;
            }
        }
    }

    // Default to 1kΩ if nothing found
    console.warn(`[CircuitGraph] No resistance value found for ${comp.id}, using default 1000Ω`);
    return 1000;
}

/**
 * Parse a resistance string with optional units (k, M, Ω, ohm)
 * Examples: "1000", "1k", "1kΩ", "1K", "4.7k", "1M", "220"
 */
function parseResistanceString(value: string): number {
    if (!value) return 0;

    // Remove any whitespace and ohm symbols
    const cleaned = value.trim().replace(/[Ωohm\s]/gi, '');

    // Check for SI prefixes
    const match = cleaned.match(/^([\d.]+)([kKmM]?)$/);
    if (!match) {
        // Try parsing as plain number
        const num = parseFloat(cleaned);
        return isNaN(num) ? 0 : num;
    }

    const num = parseFloat(match[1]);
    const suffix = match[2].toLowerCase();

    if (isNaN(num)) return 0;

    switch (suffix) {
        case 'k': return num * 1000;
        case 'm': return num * 1000000;
        default: return num;
    }
}

/**
 * Represents a wire/net in the circuit
 * All pins connected to the same net have the same voltage
 */
export interface CircuitNet {
    id: string;
    pins: string[]; // Format: "componentId:pinName"
}

/**
 * Represents a component in the circuit for simulation
 */
export interface SimComponent {
    id: string;
    type: string;
    pins: string[];
    attrs: Record<string, any>;
}

/**
 * Circuit graph that manages the netlist and component connections
 */
export class CircuitGraph {
    private nets: Map<string, CircuitNet> = new Map();
    private components: Map<string, SimComponent> = new Map();
    private pinToNet: Map<string, string> = new Map(); // pin -> netId

    // Union-Find data structure for net merging
    private parent: Map<string, string> = new Map();

    // Track ground and VCC nets for normalization
    private groundNetId: string | null = null;
    private vccNetId: string | null = null;

    constructor() {
        this.reset();
    }

    reset(): void {
        this.nets = new Map();
        this.components = new Map();
        this.pinToNet = new Map();
        this.parent = new Map();
        this.groundNetId = null;
        this.vccNetId = null;
    }

    /**
     * Normalize a net ID to its canonical name (GND, VCC, or original)
     * Call this after generateStamps() to convert raw net IDs to normalized ones
     */
    normalizeNet(netId: string): string {
        if (netId === this.groundNetId) return 'GND';
        if (netId === this.vccNetId) return 'VCC';
        return netId;
    }

    /**
     * Find the root of a node in union-find
     */
    private find(node: string): string {
        if (!this.parent.has(node)) {
            this.parent.set(node, node);
            return node;
        }

        let root = node;
        while (this.parent.get(root) !== root) {
            root = this.parent.get(root)!;
        }

        // Path compression
        let current = node;
        while (current !== root) {
            const next = this.parent.get(current)!;
            this.parent.set(current, root);
            current = next;
        }

        return root;
    }

    /**
     * Union two nodes into the same net
     */
    private union(node1: string, node2: string): void {
        const root1 = this.find(node1);
        const root2 = this.find(node2);

        if (root1 !== root2) {
            this.parent.set(root2, root1);
        }
    }

    /**
     * Add a component to the circuit
     */
    addComponent(id: string, type: string, pins: string[], attrs: Record<string, any> = {}): void {
        this.components.set(id, { id, type, pins, attrs });

        // Create individual net for each pin initially
        for (const pin of pins) {
            const pinId = `${id}:${pin}`;
            if (!this.parent.has(pinId)) {
                this.parent.set(pinId, pinId);
            }
        }
    }

    /**
     * Connect two pins together (they become the same net)
     */
    connect(pin1: string, pin2: string): void {
        // pin format: "componentId:pinName"
        this.union(pin1, pin2);
    }

    /**
     * Build the netlist from connections
     * Returns a map of netId -> list of pins
     */
    buildNetlist(): Map<string, string[]> {
        const netlist = new Map<string, string[]>();

        // Group pins by their root
        for (const [pin] of this.parent) {
            const root = this.find(pin);

            if (!netlist.has(root)) {
                netlist.set(root, []);
            }
            netlist.get(root)!.push(pin);
        }

        // Store for later lookup
        netlist.forEach((pins, netId) => {
            for (const pin of pins) {
                this.pinToNet.set(pin, netId);
            }
        });

        return netlist;
    }

    /**
     * Get the net ID for a pin
     */
    getNetForPin(componentId: string, pinName: string): string {
        const pinId = `${componentId}:${pinName}`;
        return this.find(pinId);
    }

    /**
     * Check if a net is connected to ground
     */
    isGroundNet(netId: string): boolean {
        const root = this.find(netId);
        const netPins = Array.from(this.parent.entries())
            .filter(([pin]) => this.find(pin) === root)
            .map(([pin]) => pin);

        // Check if any pin is a ground pin
        for (const pin of netPins) {
            const [compId, pinName] = pin.split(':');
            const comp = this.components.get(compId);

            if (!comp) continue;

            // Arduino GND pins
            if (comp.type.includes('arduino') &&
                (pinName === 'GND' || pinName === 'GND.1' || pinName === 'GND.2' || pinName === 'GND.3')) {
                return true;
            }

            // ESP32 GND pins
            if (comp.type.includes('esp32') &&
                (pinName === 'GND' || pinName === 'GND.1' || pinName === 'GND.2' || pinName === 'GND.3')) {
                return true;
            }

            // Battery negative terminal
            if (comp.type.includes('battery') && pinName === '-') {
                return true;
            }

            // Explicit ground component
            if (comp.type === 'ground' || comp.type === 'gnd') {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if a net is connected to VCC/5V
     */
    isVccNet(netId: string): boolean {
        const root = this.find(netId);
        const netPins = Array.from(this.parent.entries())
            .filter(([pin]) => this.find(pin) === root)
            .map(([pin]) => pin);

        for (const pin of netPins) {
            const [compId, pinName] = pin.split(':');
            const comp = this.components.get(compId);

            if (!comp) continue;

            // Arduino 5V pins
            if (comp.type.includes('arduino') && (pinName === '5V' || pinName === 'VCC')) {
                return true;
            }

            // ESP32 3.3V pins
            if (comp.type.includes('esp32') && (pinName === '3V3' || pinName === 'VIN' || pinName === 'VCC')) {
                return true;
            }

            // Battery positive terminal
            if (comp.type.includes('battery') && pinName === '+') {
                return true;
            }
        }

        return false;
    }

    /**
     * Generate MNA stamps for all components in the circuit
     */
    generateStamps(mcuPinStates: Map<string, { mode: 'input' | 'output' | 'pullup', value: boolean }>): ComponentStamp[] {
        const stamps: ComponentStamp[] = [];
        const netlist = this.buildNetlist();

        // First, identify ground and VCC nets
        this.groundNetId = null;
        this.vccNetId = null;

        for (const [netId, pins] of netlist) {
            if (this.isGroundNet(netId)) {
                this.groundNetId = netId;
                console.log(`[CircuitGraph] Found ground net: ${netId} with pins:`, pins);
            }
            if (this.isVccNet(netId)) {
                this.vccNetId = netId;
                console.log(`[CircuitGraph] Found VCC net: ${netId} with pins:`, pins);
            }
        }

        // If no ground net found, log warning
        if (!this.groundNetId) {
            console.warn('[CircuitGraph] No ground net found! Circuit needs a ground connection.');
            return stamps; // Can't simulate without ground
        }

        // Normalize net names for MNASolver (use class method)
        const normalizeNet = (netId: string): string => this.normalizeNet(netId);

        // Add VCC voltage source if there's a VCC net
        if (this.vccNetId && this.vccNetId !== this.groundNetId) {
            stamps.push({
                type: 'voltage_source',
                id: 'VCC_MAIN',
                nodePlus: 'VCC',
                nodeMinus: 'GND',
                value: 5.0
            });
        }

        // Process each component with normalized net names
        for (const [compId, comp] of this.components) {
            const componentStamps = this.getComponentStamps(comp, 'GND', mcuPinStates, normalizeNet);
            stamps.push(...componentStamps);
        }

        console.log(`[CircuitGraph] Generated ${stamps.length} stamps`);
        return stamps;
    }

    /**
     * Get MNA stamps for a specific component
     */
    private getComponentStamps(
        comp: SimComponent,
        groundNet: string,
        mcuPinStates: Map<string, { mode: 'input' | 'output' | 'pullup', value: boolean }>,
        normalizeNet: (netId: string) => string
    ): ComponentStamp[] {
        const stamps: ComponentStamp[] = [];
        const type = comp.type.toLowerCase().replace('wokwi-', '').replace('ele-', '');

        switch (type) {
            case 'resistor': {
                const rawNet1 = this.getNetForPin(comp.id, '1');
                const rawNet2 = this.getNetForPin(comp.id, '2');
                const net1 = normalizeNet(rawNet1);
                const net2 = normalizeNet(rawNet2);

                // Use smart parsing that handles multiple sources and units
                const value = parseResistanceValue(comp);

                console.log(`[CircuitGraph] Resistor ${comp.id}: value=${value}Ω, pin1 raw=${rawNet1} norm=${net1}, pin2 raw=${rawNet2} norm=${net2}`);

                stamps.push({
                    type: 'resistor',
                    id: comp.id,
                    node1: net1,
                    node2: net2,
                    value: value
                });
                break;
            }

            case 'led': {
                const rawAnodeNet = this.getNetForPin(comp.id, 'A') ||
                    this.getNetForPin(comp.id, 'anode') ||
                    this.getNetForPin(comp.id, '1');
                const rawCathodeNet = this.getNetForPin(comp.id, 'C') ||
                    this.getNetForPin(comp.id, 'cathode') ||
                    this.getNetForPin(comp.id, '2');
                const anodeNet = normalizeNet(rawAnodeNet);
                const cathodeNet = normalizeNet(rawCathodeNet);
                const color = comp.attrs.color || 'red';

                console.log(`[CircuitGraph] LED ${comp.id}: anode raw=${rawAnodeNet} norm=${anodeNet}, cathode raw=${rawCathodeNet} norm=${cathodeNet}`);

                stamps.push({
                    type: 'led',
                    id: comp.id,
                    anode: anodeNet,
                    cathode: cathodeNet,
                    color: color
                });
                break;
            }

            case 'arduino_uno':
            case 'arduino_nano':
            case 'arduino_mega':
            case 'arduino-uno':
            case 'arduino-nano':
            case 'arduino-mega': {
                // Build netlist first to see which pins are connected
                const netlist = this.buildNetlist();

                // Find which MCU pins are actually connected to other components
                const connectedPins = new Set<string>();

                for (const [netId, pins] of netlist) {
                    // A pin is "connected" if its net contains pins from OTHER components
                    const mcuPins = pins.filter(p => p.startsWith(`${comp.id}:`));
                    const otherPins = pins.filter(p => !p.startsWith(`${comp.id}:`));

                    // Only include if connected to something else
                    if (otherPins.length > 0) {
                        for (const p of mcuPins) {
                            connectedPins.add(p.split(':')[1]);
                        }
                    }
                }

                console.log(`[CircuitGraph] MCU ${comp.id} connected pins:`, Array.from(connectedPins));

                // Only add stamps for connected pins
                for (const pin of connectedPins) {
                    const pinKey = `${comp.id}:${pin}`;
                    const netId = normalizeNet(this.getNetForPin(comp.id, pin));
                    const state = mcuPinStates.get(pinKey);

                    // Special pins - ground
                    if (pin === 'GND' || pin.startsWith('GND.')) {
                        continue;
                    }

                    // VCC pins
                    if (pin === '5V' || pin === 'VCC') {
                        continue;
                    }

                    if (pin === '3.3V') {
                        stamps.push({
                            type: 'voltage_source',
                            id: `${comp.id}_3V3`,
                            nodePlus: netId,
                            nodeMinus: groundNet,
                            value: 3.3
                        });
                        continue;
                    }

                    if (pin === 'VIN' || pin === 'AREF' || pin === 'RESET') {
                        continue;
                    }

                    // Digital/Analog pins
                    if (state) {
                        if (state.mode === 'output') {
                            console.log(`[CircuitGraph] MCU output ${pinKey}: node=${netId}, value=${state.value ? 5.0 : 0.0}`);
                            stamps.push({
                                type: 'mcu_output',
                                id: pinKey,
                                node: netId,
                                value: state.value ? 5.0 : 0.0,
                                resistance: 25
                            });
                        } else if (state.mode === 'pullup') {
                            stamps.push({
                                type: 'mcu_pullup',
                                node: netId,
                                vcc: 5.0,
                                resistance: 20000
                            });
                        } else {
                            stamps.push({
                                type: 'mcu_input',
                                node: netId,
                                resistance: 10e6
                            });
                        }
                    } else {
                        // Default: output LOW
                        stamps.push({
                            type: 'mcu_output',
                            id: pinKey,
                            node: netId,
                            value: 0.0,
                            resistance: 25
                        });
                    }
                }
                break;
            }

            case 'pushbutton':
            case 'pushbutton-6mm': {
                // Pushbutton connects pins when pressed
                break;
            }

            // ESP32 MCU handling
            case 'esp32-devkit-v1':
            case 'esp32': {
                // Build netlist first to see which pins are connected
                const netlist = this.buildNetlist();

                // Find which MCU pins are actually connected to other components
                const connectedPins = new Set<string>();

                for (const [netId, pins] of netlist) {
                    // A pin is "connected" if its net contains pins from OTHER components
                    const mcuPins = pins.filter(p => p.startsWith(`${comp.id}:`));
                    const otherPins = pins.filter(p => !p.startsWith(`${comp.id}:`));

                    // Only include if connected to something else
                    if (otherPins.length > 0) {
                        for (const p of mcuPins) {
                            connectedPins.add(p.split(':')[1]);
                        }
                    }
                }

                console.log(`[CircuitGraph] ESP32 ${comp.id} connected pins:`, Array.from(connectedPins));

                // Only add stamps for connected pins
                for (const pin of connectedPins) {
                    const pinKey = `${comp.id}:${pin}`;
                    const netId = normalizeNet(this.getNetForPin(comp.id, pin));
                    const state = mcuPinStates.get(pinKey);

                    // Special pins - ground
                    if (pin === 'GND' || pin.startsWith('GND.')) {
                        continue;
                    }

                    // VCC pins
                    if (pin === '3V3' || pin === 'VIN' || pin === 'VCC') {
                        continue;
                    }

                    if (pin === 'EN' || pin === 'RESET') {
                        continue;
                    }

                    // Digital/Analog pins - ESP32 uses 3.3V logic
                    if (state) {
                        if (state.mode === 'output') {
                            console.log(`[CircuitGraph] ESP32 output ${pinKey}: node=${netId}, value=${state.value ? 3.3 : 0.0}`);
                            stamps.push({
                                type: 'mcu_output',
                                id: pinKey,
                                node: netId,
                                value: state.value ? 3.3 : 0.0, // ESP32 is 3.3V
                                resistance: 25
                            });
                        } else if (state.mode === 'pullup') {
                            stamps.push({
                                type: 'mcu_pullup',
                                node: netId,
                                vcc: 3.3, // ESP32 is 3.3V
                                resistance: 45000 // ESP32 pullup is ~45K
                            });
                        } else {
                            stamps.push({
                                type: 'mcu_input',
                                node: netId,
                                resistance: 10e6
                            });
                        }
                    } else {
                        // Default: output LOW (simulating the demo blink)
                        stamps.push({
                            type: 'mcu_output',
                            id: pinKey,
                            node: netId,
                            value: 0.0,
                            resistance: 25
                        });
                    }
                }
                break;
            }


            case 'battery':
            case 'battery-9v': {
                const plusNet = normalizeNet(this.getNetForPin(comp.id, '+'));
                const minusNet = normalizeNet(this.getNetForPin(comp.id, '-'));
                const voltage = parseFloat(comp.attrs.voltage || '9');

                stamps.push({
                    type: 'voltage_source',
                    id: comp.id,
                    nodePlus: plusNet,
                    nodeMinus: minusNet,
                    value: voltage
                });
                break;
            }

            case 'potentiometer': {
                const vccNet = normalizeNet(this.getNetForPin(comp.id, 'VCC'));
                const gndNet = normalizeNet(this.getNetForPin(comp.id, 'GND'));
                const sigNet = normalizeNet(this.getNetForPin(comp.id, 'SIG'));
                const totalR = parseFloat(comp.attrs.value || '10000');
                const position = parseFloat(comp.attrs.position || '0.5');

                const r1 = totalR * position;
                const r2 = totalR * (1 - position);

                stamps.push({
                    type: 'resistor',
                    id: `${comp.id}_R1`,
                    node1: vccNet,
                    node2: sigNet,
                    value: Math.max(r1, 1)
                });

                stamps.push({
                    type: 'resistor',
                    id: `${comp.id}_R2`,
                    node1: sigNet,
                    node2: gndNet,
                    value: Math.max(r2, 1)
                });
                break;
            }
        }

        return stamps;
    }

    /**
     * Get component by ID
     */
    getComponent(id: string): SimComponent | undefined {
        return this.components.get(id);
    }

    /**
     * Get all components
     */
    getAllComponents(): SimComponent[] {
        return Array.from(this.components.values());
    }

    /**
     * Debug: Print the circuit graph
     */
    print(): void {
        console.log('[CircuitGraph] Components:');
        for (const [id, comp] of this.components) {
            console.log(`  ${id}: ${comp.type} [${comp.pins.join(', ')}]`);
        }

        console.log('[CircuitGraph] Nets:');
        const netlist = this.buildNetlist();
        for (const [netId, pins] of netlist) {
            console.log(`  ${netId}: [${pins.join(', ')}]`);
        }
    }
}
