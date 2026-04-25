/**
 * @file led/led.sim.ts
 * @description
 * LED Simulation - defines electrical behavior for LED components.
 * 
 * An LED is modeled as a diode with:
 * - Forward voltage drop (~2V for red, varies by color)
 * - Maximum forward current (typically 20mA)
 * - Brightness calculated from current
 */

import {
  ComponentSimulation,
  ComponentInstance,
  ComponentStamp,
  ICircuitGraph
} from '../simulation/types';

/**
 * Forward voltage by LED color (approximate values)
 */
const LED_FORWARD_VOLTAGE: Record<string, number> = {
  red: 1.8,
  orange: 2.0,
  yellow: 2.1,
  green: 2.2,
  blue: 3.2,
  white: 3.2,
  purple: 3.2,
  pink: 3.2,
};

/**
 * LED Component Simulation
 * 
 * Models an LED as a diode with forward voltage drop.
 * The MNA solver calculates actual current through the LED,
 * which is then used to determine brightness.
 */
export const LedSimulation: ComponentSimulation = {
  type: 'passive',

  pins: {
    A: { name: 'Anode', role: 'anode', description: 'Positive terminal (longer leg)' },
    C: { name: 'Cathode', role: 'cathode', description: 'Negative terminal (shorter leg)' }
  },

  defaultAttrs: {
    color: 'red',
    brightness: 0,
    maxCurrent: 0.02  // 20mA
  },

  getStamps(
    component: ComponentInstance,
    graph: ICircuitGraph
  ): ComponentStamp[] {
    const anodeNet = graph.getNetForPin(component.id, 'A');
    const cathodeNet = graph.getNetForPin(component.id, 'C');

    // Normalize net names (GND becomes 'GND', etc.)
    const normalizedAnode = graph.normalizeNet(anodeNet);
    const normalizedCathode = graph.normalizeNet(cathodeNet);

    const color = component.attrs?.color || 'red';
    const forwardVoltage = LED_FORWARD_VOLTAGE[color] || 2.0;

    return [{
      type: 'led',
      id: component.id,
      anode: normalizedAnode,
      cathode: normalizedCathode,
      color: color,
      forwardVoltage: forwardVoltage,
      maxCurrent: component.attrs?.maxCurrent || 0.02
    }];
  }
};

// Also export as default for easier importing
export default LedSimulation;
