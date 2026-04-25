/**
 * @file simulation/index.ts
 * @description
 * Main export file for the component-centric simulation system.
 * 
 * This module provides:
 * - Type definitions for component simulations
 * - Registry for all component simulations
 * - Utility functions for simulation management
 */

// Export types
export * from './types';

// Export registry
export * from './registry';

// Re-export individual simulations for direct access
export { LedSimulation } from '../led/led.sim';
export { ResistorSimulation } from '../resistor/resistor.sim';
export { Battery9vSimulation } from '../battery-9v/battery-9v.sim';
export { Esp32DevkitV1Simulation } from '../esp32-devkit-v1/esp32-devkit-v1.sim';
export { ArduinoUnoSimulation } from '../arduino-uno/arduino-uno.sim';
export { PushbuttonSimulation } from '../pushbutton/pushbutton.sim';

