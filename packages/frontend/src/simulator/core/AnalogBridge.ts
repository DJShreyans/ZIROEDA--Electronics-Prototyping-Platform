/**
 * @file AnalogBridge.ts
 * @description
 * Bridge between the existing digital CircuitSimulator and the new AnalogEngine.
 * 
 * This module:
 * 1. Syncs MCU pin states from avr8js to the analog engine
 * 2. Runs MNA solver each frame
 * 3. Provides accurate voltage readings for any node
 * 4. Calculates LED brightness based on actual current
 */

import { AnalogEngine, ComponentDef, Connection } from '../analog';
import { AVRRunner } from './AVRRunner';

// Inline type definitions to avoid import issues
interface CircuitConnection {
    from: string;
    fromPort: string;
    to: string;
    toPort: string;
}

interface CircuitComponent {
    id: string;
    type: string;
    attrs?: Record<string, any>;
    attributes?: Record<string, any>;
    label?: string;
    code?: string;
}

interface CircuitDesign {
    components: CircuitComponent[];
    connections: CircuitConnection[];
}

// Port addresses
const PORT_B_ADDR = 0x25;
const PORT_C_ADDR = 0x28;
const PORT_D_ADDR = 0x2b;
const DDR_B_ADDR = 0x24;
const DDR_C_ADDR = 0x27;
const DDR_D_ADDR = 0x2a;

/**
 * Pin mode from DDR register
 */
type PinMode = 'input' | 'output' | 'pullup';

/**
 * Bridge between avr8js/esp32js and the analog engine
 */
export class AnalogBridge {
    private engine: AnalogEngine;
    private runner: AVRRunner | null = null;
    private esp32Runner: any = null;  // ESP32Runner type
    private boardType: 'avr' | 'esp32' = 'avr';

    // MCU component ID
    private mcuId: string = '';

    // Map from netId to pins (for reverse lookup)
    private netToPins: Map<string, string[]> = new Map();

    // Pin to net mapping (copied from main simulator)
    private pinToNet: Map<string, string> = new Map();

    // Track if analog engine is active (has analog components)
    private isActive: boolean = false;

    // Last LED brightness values
    private ledBrightness: Map<string, number> = new Map();

    // Debug mode
    private debug: boolean = false;

    constructor() {
        this.engine = new AnalogEngine();
    }


    /**
     * Load circuit design into the analog engine
     */
    loadCircuit(design: CircuitDesign): void {
        this.engine.reset();
        this.ledBrightness.clear();
        this.pinToNet.clear();
        this.netToPins.clear();

        // Find MCU
        const mcu = design.components.find((c: CircuitComponent) =>
            c.type.includes('arduino') || c.type.includes('esp32') || c.type.includes('stm32')
        );
        this.mcuId = mcu?.id || '';

        // Convert components to engine format
        // Merge attrs, attributes, and label (AI sometimes puts resistance in different places)
        const components: ComponentDef[] = design.components.map((c: CircuitComponent) => ({
            id: c.id,
            type: c.type,
            attrs: {
                ...c.attributes,  // AI puts values in attributes
                ...c.attrs,       // Override with attrs if both exist
                label: c.label    // Include label for fallback parsing
            }
        }));

        // Convert connections to engine format
        const connections: Connection[] = design.connections.map((conn: CircuitConnection) => ({
            from: `${conn.from}:${conn.fromPort}`,
            to: `${conn.to}:${conn.toPort}`
        }));

        // Check if we have any analog components (resistors, LEDs, etc.)
        this.isActive = design.components.some((c: CircuitComponent) =>
            c.type.includes('resistor') ||
            c.type.includes('led') ||
            c.type.includes('battery') ||
            c.type.includes('capacitor') ||
            c.type.includes('inductor') ||
            c.type.includes('potentiometer')
        );

        if (this.isActive) {
            this.engine.loadCircuit(components, connections);
            console.log('[AnalogBridge] Analog engine activated');
        } else {
            console.log('[AnalogBridge] No analog components, engine disabled');
        }
    }

    /**
     * Set the AVR runner reference
     */
    setRunner(runner: AVRRunner | null): void {
        this.runner = runner;
        this.boardType = 'avr';
    }

    /**
     * Set the ESP32 runner reference
     */
    setESP32Runner(runner: any): void {
        this.esp32Runner = runner;
        this.boardType = 'esp32';
    }


    /**
     * Sync pin to net mapping from main simulator
     */
    setPinToNet(pinToNet: Map<string, string>): void {
        this.pinToNet = new Map(pinToNet);

        // Build reverse map
        this.netToPins.clear();
        for (const [pin, net] of pinToNet) {
            if (!this.netToPins.has(net)) {
                this.netToPins.set(net, []);
            }
            this.netToPins.get(net)!.push(pin);
        }
    }

    /**
     * Get pin mode from DDR register
     */
    private getPinMode(port: 'B' | 'C' | 'D', bit: number): PinMode {
        if (!this.runner) return 'input';

        const ddrAddr = port === 'B' ? DDR_B_ADDR : port === 'C' ? DDR_C_ADDR : DDR_D_ADDR;
        const ddrValue = this.runner.cpu.data[ddrAddr];

        const isOutput = (ddrValue & (1 << bit)) !== 0;

        if (isOutput) {
            return 'output';
        }

        // Check if internal pullup is enabled (PORT bit set while DDR bit is 0)
        const portAddr = port === 'B' ? PORT_B_ADDR : port === 'C' ? PORT_C_ADDR : PORT_D_ADDR;
        const portValue = this.runner.cpu.data[portAddr];
        const pullupEnabled = (portValue & (1 << bit)) !== 0;

        return pullupEnabled ? 'pullup' : 'input';
    }

    /**
     * Get pin value from PORT register
     */
    private getPinValue(port: 'B' | 'C' | 'D', bit: number): boolean {
        if (!this.runner) return false;

        const portAddr = port === 'B' ? PORT_B_ADDR : port === 'C' ? PORT_C_ADDR : PORT_D_ADDR;
        const portValue = this.runner.cpu.data[portAddr];

        return (portValue & (1 << bit)) !== 0;
    }

    /**
     * Sync all MCU pin states to the analog engine
     */
    syncMcuPins(): void {
        if (!this.isActive || !this.mcuId) return;

        // Handle ESP32
        if (this.boardType === 'esp32' && this.esp32Runner) {
            // ESP32 GPIO pins 0-39
            const esp32Pins = [0, 2, 4, 5, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33, 34, 35, 36, 39];

            for (const pin of esp32Pins) {
                const pinName = `D${pin}`;
                const value = this.esp32Runner.getPinState(pin) === 1;
                // ESP32Runner always outputs, PIN 2 is demo blink
                this.engine.setMcuPinState(this.mcuId, pinName, 'output', value);
            }
            return;
        }

        // Handle AVR (Arduino)
        if (!this.runner) return;

        // Map Arduino pin numbers to port/bit
        const pinMapping: Record<string, { port: 'B' | 'C' | 'D', bit: number }> = {
            '0': { port: 'D', bit: 0 },
            '1': { port: 'D', bit: 1 },
            '2': { port: 'D', bit: 2 },
            '3': { port: 'D', bit: 3 },
            '4': { port: 'D', bit: 4 },
            '5': { port: 'D', bit: 5 },
            '6': { port: 'D', bit: 6 },
            '7': { port: 'D', bit: 7 },
            '8': { port: 'B', bit: 0 },
            '9': { port: 'B', bit: 1 },
            '10': { port: 'B', bit: 2 },
            '11': { port: 'B', bit: 3 },
            '12': { port: 'B', bit: 4 },
            '13': { port: 'B', bit: 5 },
            'A0': { port: 'C', bit: 0 },
            'A1': { port: 'C', bit: 1 },
            'A2': { port: 'C', bit: 2 },
            'A3': { port: 'C', bit: 3 },
            'A4': { port: 'C', bit: 4 },
            'A5': { port: 'C', bit: 5 },
        };

        for (const [pinName, config] of Object.entries(pinMapping)) {
            const mode = this.getPinMode(config.port, config.bit);
            const value = this.getPinValue(config.port, config.bit);

            this.engine.setMcuPinState(this.mcuId, pinName, mode, value);
        }
    }

    /**
     * Run one step of analog simulation
     */
    step(): void {
        if (!this.isActive) return;

        // Sync MCU pin states
        this.syncMcuPins();

        // Run MNA solver
        const result = this.engine.step();

        if (result.success) {
            // Store LED brightness values
            for (const [id, brightness] of result.ledBrightness) {
                this.ledBrightness.set(id, brightness);
            }

            if (this.debug) {
                this.engine.debug();
            }
        }
    }

    /**
     * Get voltage at a component pin
     * Returns the MNA-calculated voltage if available, otherwise falls back to digital
     */
    getVoltage(compId: string, pinName: string): number | null {
        if (!this.isActive) return null;

        const voltage = this.engine.getVoltage(compId, pinName);

        // If voltage is 0, it might mean the node wasn't found
        // Return null to let the caller use the fallback
        if (voltage === 0) {
            // Check if this pin is actually in the engine
            // For now, just return the value
        }

        return voltage;
    }

    /**
     * Get LED brightness (0-1) based on actual current
     */
    getLedBrightness(compId: string): number | null {
        if (!this.isActive) return null;
        return this.ledBrightness.get(compId) ?? null;
    }

    /**
     * Set button state
     */
    setButtonState(compId: string, pressed: boolean): void {
        if (!this.isActive) return;
        this.engine.setButtonState(compId, pressed);
    }

    /**
     * Set potentiometer position
     */
    setPotPosition(compId: string, position: number): void {
        if (!this.isActive) return;
        this.engine.setPotPosition(compId, position);
    }

    /**
     * Check if analog engine is active
     */
    getIsActive(): boolean {
        return this.isActive;
    }

    /**
     * Enable/disable debug mode
     */
    setDebug(enabled: boolean): void {
        this.debug = enabled;
    }

    /**
     * Reset the bridge
     */
    reset(): void {
        this.engine.reset();
        this.runner = null;
        this.esp32Runner = null;
        this.boardType = 'avr';
        this.mcuId = '';
        this.ledBrightness.clear();
        this.pinToNet.clear();
        this.netToPins.clear();
        this.isActive = false;
    }
}

// Export singleton instance
export const analogBridge = new AnalogBridge();
