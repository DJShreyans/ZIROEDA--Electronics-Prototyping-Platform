/**
 * @file simulation/types.ts
 * @description
 * Core types for the component-centric simulation architecture.
 * Each component has its own simulation logic - no component is "king".
 * 
 * This enables:
 * - Battery + LED circuits (no MCU needed)
 * - Any component combination
 * - Easy addition of new components
 * - MCU as just another component
 */

/**
 * Pin role in a component
 */
export type PinRole =
    | 'passive'    // Can be either input or output (resistor terminals)
    | 'input'      // Input only (sensor output, MCU input)
    | 'output'     // Output only (power source, MCU output)
    | 'power'      // VCC/GND power pins
    | 'anode'      // Positive terminal (LED, diode)
    | 'cathode'    // Negative terminal (LED, diode)
    | 'bidirectional'; // Can switch between input/output

/**
 * Pin definition for a component
 */
export interface PinDef {
    name: string;
    role: PinRole;
    voltage?: number;        // Default voltage (for power pins)
    description?: string;    // Human-readable description
}

/**
 * Component instance with attributes and connections
 */
export interface ComponentInstance {
    id: string;
    type: string;
    attrs: Record<string, any>;
    connectedPins: string[];  // Pins that are connected to something
}

/**
 * MNA Component Stamp - used by the solver
 */
export interface ComponentStamp {
    type: 'resistor' | 'voltage_source' | 'current_source' | 'led' |
    'capacitor' | 'inductor' | 'diode' | 'mcu_output' | 'mcu_input' | 'mcu_pullup' | 'wire';
    id: string;
    [key: string]: any;
}

/**
 * Circuit graph interface for stamp generation
 */
export interface ICircuitGraph {
    getNetForPin(componentId: string, pinName: string): string;
    normalizeNet(netId: string): string;
}

/**
 * Pin state for MCU outputs
 */
export interface PinState {
    mode: 'input' | 'output' | 'pullup' | 'pwm';
    value: number;           // 0 or 1 for digital, 0-255 for PWM
    voltage: number;         // Actual voltage (3.3V or 5V for HIGH)
}

/**
 * Simulation state change callback
 */
export type SimulationCallback = (componentId: string, event: string, data: any) => void;

/**
 * Core simulation interface - every component implements this
 * 
 * This is the heart of the component-centric architecture.
 * Each component defines:
 * - Its pins
 * - How to generate MNA stamps for the solver
 * - Optional tick behavior (for MCUs, timers, etc.)
 * - Optional state query methods
 */
export interface ComponentSimulation {
    /**
     * Component type category
     */
    type: 'passive' | 'source' | 'active' | 'mcu' | 'sensor' | 'display' | 'actuator';

    /**
     * Pin definitions
     */
    pins: Record<string, PinDef>;

    /**
     * Default attribute values
     */
    defaultAttrs?: Record<string, any>;

    /**
     * Supply voltage (for MCUs and powered components)
     */
    supplyVoltage?: number;

    /**
     * Create a simulation instance for this component
     * Called once when the simulation starts
     */
    createInstance?(component: ComponentInstance): ComponentSimInstance;

    /**
     * Generate MNA stamps for the circuit solver
     * This is where the component's electrical behavior is defined
     */
    getStamps(
        component: ComponentInstance,
        graph: ICircuitGraph,
        instanceState?: any
    ): ComponentStamp[];
}

/**
 * Runtime instance of a component simulation
 * Used for components with internal state (MCUs, counters, etc.)
 */
export interface ComponentSimInstance {
    /**
     * Component ID
     */
    componentId: string;

    /**
     * Internal state (GPIO, registers, memory, etc.)
     */
    state: any;

    /**
     * Called every simulation tick
     * @param cycles Number of clock cycles to execute
     */
    tick?(cycles: number): void;

    /**
     * Get the current state of a pin
     */
    getPinState?(pin: string | number): PinState;

    /**
     * Set a pin state (for inputs)
     */
    setPinState?(pin: string | number, state: Partial<PinState>): void;

    /**
     * Handle serial input
     */
    serialWrite?(data: Uint8Array): void;

    /**
     * Reset the instance to initial state
     */
    reset?(): void;

    /**
     * Callback for events (serial output, interrupts, etc.)
     */
    onEvent?: SimulationCallback;
}

/**
 * Simulation registry entry
 */
export interface SimulationRegistryEntry {
    simulation: ComponentSimulation;
    aliases: string[];  // Alternative type names (wokwi-led, ele-led, etc.)
}
