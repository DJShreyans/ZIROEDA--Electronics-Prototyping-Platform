/**
 * @file AnalogEngine.ts
 * @description
 * Analog simulation engine that integrates MNA solver with the circuit graph.
 * This is the main interface for analog circuit simulation.
 * 
 * Responsibilities:
 * - Build circuit graph from design
 * - Run MNA solver each simulation step
 * - Provide voltage/current queries for any node/branch
 * - Integrate with MCU simulation (avr8js)
 */

import { MNASolver, ComponentStamp } from './MNASolver';
import { CircuitGraph } from './CircuitGraph';

/**
 * Connection definition (from circuit design)
 */
export interface Connection {
    from: string; // "componentId:pinName"
    to: string;   // "componentId:pinName"
}

/**
 * Component definition (from circuit design)
 */
export interface ComponentDef {
    id: string;
    type: string;
    attrs?: Record<string, any>;
}

/**
 * Pin state for MCU pins
 */
export interface McuPinState {
    mode: 'input' | 'output' | 'pullup';
    value: boolean;
}

/**
 * Simulation results
 */
export interface SimulationResult {
    nodeVoltages: Map<string, number>;
    branchCurrents: Map<string, number>;
    ledBrightness: Map<string, number>;
    success: boolean;
    error?: string;
}

/**
 * Known pin configurations for common components
 */
const COMPONENT_PINS: Record<string, string[]> = {
    'resistor': ['1', '2'],
    'wokwi-resistor': ['1', '2'],
    'led': ['A', 'C'],
    'wokwi-led': ['A', 'C'],
    'pushbutton': ['1.l', '1.r', '2.l', '2.r'],
    'wokwi-pushbutton': ['1.l', '1.r', '2.l', '2.r'],
    'pushbutton-6mm': ['1.l', '1.r', '2.l', '2.r'],
    'wokwi-pushbutton-6mm': ['1.l', '1.r', '2.l', '2.r'],
    'potentiometer': ['VCC', 'GND', 'SIG'],
    'wokwi-potentiometer': ['VCC', 'GND', 'SIG'],
    'battery': ['+', '-'],
    'battery-9v': ['+', '-'],
    'wokwi-battery': ['+', '-'],
    // Arduino pins (simplified - we'll add more dynamically)
    'arduino_uno': ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13',
        'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'GND', 'GND.1', 'GND.2', '5V', '3.3V', 'VIN'],
    'wokwi-arduino-uno': ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13',
        'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'GND', 'GND.1', 'GND.2', '5V', '3.3V', 'VIN'],
    'arduino_nano': ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13',
        'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'GND', '5V', '3.3V', 'VIN'],
    'wokwi-arduino-nano': ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13',
        'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'GND', '5V', '3.3V', 'VIN'],
};

/**
 * Main analog simulation engine
 */
export class AnalogEngine {
    private solver: MNASolver;
    private graph: CircuitGraph;

    // MCU pin states (updated by avr8js bridge)
    private mcuPinStates: Map<string, McuPinState> = new Map();

    // Button states (updated by UI)
    private buttonStates: Map<string, boolean> = new Map();

    // Potentiometer positions (0-1)
    private potPositions: Map<string, number> = new Map();

    // Last simulation results
    private lastResult: SimulationResult | null = null;

    // Cached stamps for performance
    private cachedStamps: ComponentStamp[] = [];
    private stampsDirty = true;

    constructor() {
        this.solver = new MNASolver();
        this.graph = new CircuitGraph();
    }

    /**
     * Reset the engine for a new circuit
     */
    reset(): void {
        this.solver.reset();
        this.graph.reset();
        this.mcuPinStates.clear();
        this.buttonStates.clear();
        this.potPositions.clear();
        this.lastResult = null;
        this.cachedStamps = [];
        this.stampsDirty = true;
    }

    /**
     * Load a circuit design
     * Only registers pins that are actually used in connections
     */
    loadCircuit(components: ComponentDef[], connections: Connection[]): void {
        this.reset();

        // First, collect all pins that are actually used in connections
        const usedPins = new Set<string>();
        for (const conn of connections) {
            usedPins.add(conn.from);
            usedPins.add(conn.to);
        }

        console.log('[AnalogEngine] Pins used in connections:', Array.from(usedPins));

        // Add components with only the pins that are actually connected
        for (const comp of components) {
            // Get pins that are actually used for this component
            const connectedPins = Array.from(usedPins)
                .filter(pin => pin.startsWith(`${comp.id}:`))
                .map(pin => pin.split(':')[1]);

            if (connectedPins.length > 0 || !comp.type.includes('arduino')) {
                // For Arduino: only add connected pins
                // For other components: add standard pins (they're usually all connected)
                const pins = comp.type.includes('arduino')
                    ? connectedPins
                    : this.getPinsForComponent(comp.type);

                this.graph.addComponent(comp.id, comp.type, pins, comp.attrs || {});
                console.log(`[AnalogEngine] Added ${comp.id} (${comp.type}) with pins:`, pins);
            }
        }

        // Add all connections
        for (const conn of connections) {
            this.graph.connect(conn.from, conn.to);
        }

        this.stampsDirty = true;
    }

    /**
     * Get pins for a component type
     */
    private getPinsForComponent(type: string): string[] {
        const normalizedType = type.toLowerCase();

        // Check known configurations
        for (const [key, pins] of Object.entries(COMPONENT_PINS)) {
            if (normalizedType.includes(key.toLowerCase())) {
                return pins;
            }
        }

        // Default pins
        return ['1', '2'];
    }

    /**
     * Set MCU pin state (called by avr8js bridge)
     */
    setMcuPinState(componentId: string, pinName: string, mode: 'input' | 'output' | 'pullup', value: boolean): void {
        const key = `${componentId}:${pinName}`;
        const currentState = this.mcuPinStates.get(key);

        // Only mark dirty if state actually changed
        if (!currentState || currentState.mode !== mode || currentState.value !== value) {
            this.mcuPinStates.set(key, { mode, value });
            this.stampsDirty = true;
        }
    }

    /**
     * Set button state (called by UI)
     */
    setButtonState(componentId: string, pressed: boolean): void {
        const current = this.buttonStates.get(componentId);
        if (current !== pressed) {
            this.buttonStates.set(componentId, pressed);
            this.stampsDirty = true;
        }
    }

    /**
     * Set potentiometer position (called by UI)
     */
    setPotPosition(componentId: string, position: number): void {
        const clamped = Math.max(0, Math.min(1, position));
        const current = this.potPositions.get(componentId);
        if (current !== clamped) {
            this.potPositions.set(componentId, clamped);
            this.stampsDirty = true;
        }
    }

    /**
     * Update component attributes (e.g., potentiometer position)
     */
    private updateComponentAttrs(): void {
        for (const [compId, position] of this.potPositions) {
            const comp = this.graph.getComponent(compId);
            if (comp) {
                comp.attrs.position = position;
            }
        }
    }

    /**
     * Run one step of analog simulation
     */
    step(): SimulationResult {
        try {
            // Update component attributes
            this.updateComponentAttrs();

            // Generate stamps if needed
            if (this.stampsDirty) {
                this.cachedStamps = this.graph.generateStamps(this.mcuPinStates);
                this.stampsDirty = false;
            }

            // Skip if no stamps
            if (this.cachedStamps.length === 0) {
                this.lastResult = {
                    nodeVoltages: new Map(),
                    branchCurrents: new Map(),
                    ledBrightness: new Map(),
                    success: true
                };
                return this.lastResult;
            }

            // Reset solver
            this.solver.reset();

            // First pass: register all nodes AND count voltage sources
            // We need to know the total size before building the matrix
            for (const stamp of this.cachedStamps) {
                // Register all nodes
                if (stamp.node1) this.solver.getNodeIndex(stamp.node1);
                if (stamp.node2) this.solver.getNodeIndex(stamp.node2);
                if (stamp.nodePlus) this.solver.getNodeIndex(stamp.nodePlus);
                if (stamp.nodeMinus) this.solver.getNodeIndex(stamp.nodeMinus);
                if (stamp.node) this.solver.getNodeIndex(stamp.node);
                if (stamp.anode) this.solver.getNodeIndex(stamp.anode);
                if (stamp.cathode) this.solver.getNodeIndex(stamp.cathode);

                // Pre-register voltage sources to count them
                // This ensures the matrix is sized correctly
                if (stamp.type === 'voltage_source' && stamp.id) {
                    this.solver.registerVoltageSource(stamp.id);
                }
                if (stamp.type === 'led' && stamp.id) {
                    // LED creates an internal voltage source
                    this.solver.registerVoltageSource(stamp.id);
                    // Also register internal node
                    this.solver.getNodeIndex(`${stamp.id}_internal`);
                }
                if (stamp.type === 'mcu_output' && stamp.id) {
                    // MCU output creates internal node and voltage source
                    this.solver.getNodeIndex(`${stamp.id}_internal`);
                    this.solver.registerVoltageSource(stamp.id);
                }
                if (stamp.type === 'diode' && stamp.id) {
                    // Diode creates internal voltage source and node
                    this.solver.registerVoltageSource(stamp.id);
                    this.solver.getNodeIndex(`${stamp.id}_internal`);
                }
                if (stamp.type === 'mcu_pullup') {
                    // MCU pullup creates VCC internal source
                    this.solver.getNodeIndex('VCC_INTERNAL');
                    this.solver.registerVoltageSource('VCC_SOURCE');
                }
            }

            // Now prepare the matrix with correct size
            this.solver.prepare();

            // Apply all stamps
            this.solver.applyStamps(this.cachedStamps);

            // Solve
            const success = this.solver.solve();

            if (!success) {
                this.lastResult = {
                    nodeVoltages: new Map(),
                    branchCurrents: new Map(),
                    ledBrightness: new Map(),
                    success: false,
                    error: 'Matrix is singular - check for floating nodes or short circuits'
                };
                return this.lastResult;
            }

            // Extract results
            const nodeVoltages = new Map<string, number>();
            const branchCurrents = new Map<string, number>();
            const ledBrightness = new Map<string, number>();

            // Get node voltages for all component pins
            // Use normalized net names since that's what's in the MNA solver
            for (const comp of this.graph.getAllComponents()) {
                for (const pin of comp.pins) {
                    const rawNetId = this.graph.getNetForPin(comp.id, pin);
                    const normalizedNetId = this.graph.normalizeNet(rawNetId);
                    const voltage = this.solver.getNodeVoltage(normalizedNetId);
                    nodeVoltages.set(`${comp.id}:${pin}`, voltage);
                }

                // Calculate LED brightness
                // Calculate LED brightness
                if (comp.type.toLowerCase().includes('led')) {
                    // Get raw signed current (positive = Anode->Cathode)
                    const rawCurrent = this.solver.getVoltageSourceCurrent(comp.id);

                    // Ignore reverse current (LEDs don't light up in reverse bias)
                    // The MNA voltage source model can act like a battery in reverse, so we clamp to 0
                    const current = Math.max(0, rawCurrent);

                    // Typical LED: 20mA = full brightness
                    const brightness = Math.min(1.0, current / 0.020);

                    // Add small threshold to avoid noise
                    const finalBrightness = current > 0.0001 ? brightness : 0;

                    console.log(`[AnalogEngine] LED ${comp.id}: current=${(current * 1000).toFixed(2)}mA (raw=${(rawCurrent * 1000).toFixed(2)}), brightness=${(finalBrightness * 100).toFixed(1)}%`);
                    ledBrightness.set(comp.id, finalBrightness);
                }
            }

            this.lastResult = {
                nodeVoltages,
                branchCurrents,
                ledBrightness,
                success: true
            };

            return this.lastResult;
        } catch (error) {
            console.error('[AnalogEngine] Step error:', error);
            this.lastResult = {
                nodeVoltages: new Map(),
                branchCurrents: new Map(),
                ledBrightness: new Map(),
                success: false,
                error: String(error)
            };
            return this.lastResult;
        }
    }

    /**
     * Get voltage at a component pin
     */
    getVoltage(componentId: string, pinName: string): number {
        if (!this.lastResult?.success) return 0;
        return this.lastResult.nodeVoltages.get(`${componentId}:${pinName}`) || 0;
    }

    /**
     * Get LED brightness (0-1)
     */
    getLedBrightness(componentId: string): number {
        if (!this.lastResult?.success) return 0;
        return this.lastResult.ledBrightness.get(componentId) || 0;
    }

    /**
     * Get ADC reading for an MCU analog pin (0-1023)
     */
    getAdcReading(componentId: string, pinName: string): number {
        const voltage = this.getVoltage(componentId, pinName);
        // ADC: 0V = 0, 5V = 1023
        const reading = Math.round((voltage / 5.0) * 1023);
        return Math.max(0, Math.min(1023, reading));
    }

    /**
     * Get digital reading for an MCU pin (HIGH/LOW)
     */
    getDigitalReading(componentId: string, pinName: string): boolean {
        const voltage = this.getVoltage(componentId, pinName);
        // TTL: >2.5V = HIGH, <2.5V = LOW
        return voltage > 2.5;
    }

    /**
     * Debug: print circuit and solution
     */
    debug(): void {
        console.log('=== Analog Engine Debug ===');
        this.graph.print();
        console.log('\nMCU Pin States:');
        this.mcuPinStates.forEach((state: McuPinState, key: string) => {
            console.log(`  ${key}: ${state.mode}, ${state.value}`);
        });
        console.log('\nSolver:');
        this.solver.printMatrix();
    }
}

// Export singleton instance
export const analogEngine = new AnalogEngine();

