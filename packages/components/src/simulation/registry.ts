/**
 * @file simulation/registry.ts
 * @description
 * Component Simulation Registry - the central hub for all component simulations.
 * 
 * This registry:
 * - Maps component types to their simulation logic
 * - Handles multiple aliases (wokwi-led, ele-led, led)
 * - Provides a single point of access for the simulation engine
 * 
 * To add a new component:
 * 1. Create a simulation file (e.g., my-component.sim.ts)
 * 2. Import it here
 * 3. Register it with registerSimulation()
 */

import { ComponentSimulation, SimulationRegistryEntry } from './types';

// Import all component simulations
import { LedSimulation } from '../led/led.sim';
import { ResistorSimulation } from '../resistor/resistor.sim';
import { Battery9vSimulation } from '../battery-9v/battery-9v.sim';
import { Esp32DevkitV1Simulation } from '../esp32-devkit-v1/esp32-devkit-v1.sim';
import { ArduinoUnoSimulation } from '../arduino-uno/arduino-uno.sim';
import { PushbuttonSimulation } from '../pushbutton/pushbutton.sim';

/**
 * The simulation registry
 * Maps component type names to their simulation definitions
 */
class SimulationRegistry {
    private registry: Map<string, ComponentSimulation> = new Map();

    /**
     * Register a component simulation with its aliases
     */
    register(simulation: ComponentSimulation, ...typeNames: string[]): void {
        for (const typeName of typeNames) {
            this.registry.set(typeName.toLowerCase(), simulation);
        }
    }

    /**
     * Get simulation for a component type
     */
    get(typeName: string): ComponentSimulation | undefined {
        return this.registry.get(typeName.toLowerCase());
    }

    /**
     * Check if a component type has a simulation
     */
    has(typeName: string): boolean {
        return this.registry.has(typeName.toLowerCase());
    }

    /**
     * Get all registered type names
     */
    getRegisteredTypes(): string[] {
        return Array.from(this.registry.keys());
    }

    /**
     * Get count of registered simulations
     */
    get count(): number {
        return this.registry.size;
    }
}

// Create the singleton registry
export const simulationRegistry = new SimulationRegistry();

// ============================================
// Register all component simulations
// ============================================

// LED - various aliases
simulationRegistry.register(
    LedSimulation,
    'led',
    'wokwi-led',
    'ele-led',
    'ziro-led'
);

// Resistor - various aliases
simulationRegistry.register(
    ResistorSimulation,
    'resistor',
    'wokwi-resistor',
    'ele-resistor',
    'ziro-resistor'
);

// Battery 9V - various aliases
simulationRegistry.register(
    Battery9vSimulation,
    'battery-9v',
    'wokwi-battery-9v',
    'battery',
    'wokwi-battery',
    'ele-battery-9v',
    'ziro-battery'
);

// ESP32 DevKit V1 - various aliases
simulationRegistry.register(
    Esp32DevkitV1Simulation,
    'esp32-devkit-v1',
    'wokwi-esp32-devkit-v1',
    'esp32',
    'wokwi-esp32',
    'ele-esp32-devkit-v1',
    'ziro-esp32'
);

// Arduino UNO - various aliases
simulationRegistry.register(
    ArduinoUnoSimulation,
    'arduino-uno',
    'wokwi-arduino-uno',
    'arduino',
    'wokwi-arduino',
    'ele-arduino-uno',
    'ziro-arduino-uno'
);

// Pushbutton - various aliases
simulationRegistry.register(
    PushbuttonSimulation,
    'pushbutton',
    'wokwi-pushbutton',
    'pushbutton-6mm',
    'wokwi-pushbutton-6mm',
    'button',
    'ele-pushbutton',
    'ziro-button'
);

// ============================================
// Export convenience functions
// ============================================

/**
 * Get simulation for a component type
 */
export function getSimulation(typeName: string): ComponentSimulation | undefined {
    return simulationRegistry.get(typeName);
}

/**
 * Check if a component type has simulation support
 */
export function hasSimulation(typeName: string): boolean {
    return simulationRegistry.has(typeName);
}

/**
 * Register a new component simulation
 */
export function registerSimulation(
    simulation: ComponentSimulation,
    ...typeNames: string[]
): void {
    simulationRegistry.register(simulation, ...typeNames);
}

// Log the registered simulations for debugging
console.log(`[SimulationRegistry] Registered ${simulationRegistry.count} component types:`,
    simulationRegistry.getRegisteredTypes().join(', '));
