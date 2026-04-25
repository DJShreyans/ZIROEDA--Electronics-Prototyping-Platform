/**
 * @file battery-9v/battery-9v.sim.ts
 * @description
 * Battery Simulation - defines electrical behavior for battery/power source components.
 * 
 * A battery is modeled as an ideal voltage source:
 * - Fixed voltage between terminals
 * - Positive terminal (+) and Negative terminal (-)
 * - Can supply current to the circuit
 */

import {
  ComponentSimulation,
  ComponentInstance,
  ComponentStamp,
  ICircuitGraph
} from '../simulation/types';

/**
 * Battery Component Simulation
 * 
 * Models an ideal voltage source.
 * The MNA solver treats this as a voltage source with
 * known voltage between two nodes.
 */
export const Battery9vSimulation: ComponentSimulation = {
  type: 'source',

  pins: {
    '+': {
      name: 'Positive',
      role: 'anode',
      voltage: 9,
      description: 'Positive terminal (longer terminal)'
    },
    '-': {
      name: 'Negative',
      role: 'cathode',
      voltage: 0,
      description: 'Negative terminal / Ground (shorter terminal)'
    }
  },

  defaultAttrs: {
    voltage: 9,
    capacity: 500,  // mAh
    internal_resistance: 1  // Ω
  },

  getStamps(
    component: ComponentInstance,
    graph: ICircuitGraph
  ): ComponentStamp[] {
    const plusNet = graph.getNetForPin(component.id, '+');
    const minusNet = graph.getNetForPin(component.id, '-');

    const normalizedPlus = graph.normalizeNet(plusNet);
    const normalizedMinus = graph.normalizeNet(minusNet);

    const voltage = parseFloat(component.attrs?.voltage || '9');

    return [{
      type: 'voltage_source',
      id: component.id,
      nodePlus: normalizedPlus,
      nodeMinus: normalizedMinus,
      value: voltage
    }];
  }
};

// Also export as default
export default Battery9vSimulation;
