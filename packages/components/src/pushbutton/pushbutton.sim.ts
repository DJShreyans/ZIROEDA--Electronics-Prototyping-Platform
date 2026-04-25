/**
 * @file pushbutton/pushbutton.sim.ts
 * @description
 * Pushbutton Simulation - a simple momentary switch.
 * 
 * When pressed: acts like a wire (very low resistance)
 * When released: acts like an open circuit (very high resistance)
 * 
 * The pushbutton is essential for user input in circuits.
 */

import {
  ComponentSimulation,
  ComponentInstance,
  ComponentSimInstance,
  ComponentStamp,
  ICircuitGraph
} from '../simulation/types';

/**
 * Resistance when button is pressed (near 0)
 */
const PRESSED_RESISTANCE = 0.1;

/**
 * Resistance when button is released (open circuit)
 */
const RELEASED_RESISTANCE = 10e9;

/**
 * Pushbutton state
 */
interface PushbuttonState {
  pressed: boolean;
}

/**
 * Pushbutton Component Simulation
 * 
 * Models a simple SPST (Single Pole Single Throw) momentary switch.
 * When pressed, it connects two terminals with very low resistance.
 * When released, it's an open circuit.
 */
export const PushbuttonSimulation: ComponentSimulation = {
  type: 'active',

  pins: {
    '1.l': { name: 'Left Top', role: 'passive', description: 'Left side top terminal' },
    '2.l': { name: 'Left Bottom', role: 'passive', description: 'Left side bottom terminal' },
    '1.r': { name: 'Right Top', role: 'passive', description: 'Right side top terminal' },
    '2.r': { name: 'Right Bottom', role: 'passive', description: 'Right side bottom terminal' }
  },

  defaultAttrs: {
    pressed: false,
    bounce: false,  // Simulate contact bounce
    debounceMs: 10
  },

  /**
   * Create a simulation instance for this pushbutton
   */
  createInstance(component: ComponentInstance): ComponentSimInstance {
    const state: PushbuttonState = {
      pressed: component.attrs?.pressed || false
    };

    return {
      componentId: component.id,
      state,

      /**
       * Get pressed state
       */
      getPinState(): any {
        return { pressed: state.pressed };
      },

      /**
       * Set pressed state (from UI interaction)
       */
      setPinState(_pin: string | number, newState: any): void {
        if (newState.pressed !== undefined) {
          state.pressed = newState.pressed;
        }
      },

      reset(): void {
        state.pressed = false;
      }
    };
  },

  /**
   * Generate MNA stamps based on button state
   */
  getStamps(
    component: ComponentInstance,
    graph: ICircuitGraph,
    instanceState?: PushbuttonState
  ): ComponentStamp[] {
    const pressed = instanceState?.pressed ?? component.attrs?.pressed ?? false;

    // Get all connected pin nets
    const net1l = graph.getNetForPin(component.id, '1.l');
    const net2l = graph.getNetForPin(component.id, '2.l');
    const net1r = graph.getNetForPin(component.id, '1.r');
    const net2r = graph.getNetForPin(component.id, '2.r');

    const stamps: ComponentStamp[] = [];

    // Internal connections (left top to right top, left bottom to right bottom)
    // These are always connected
    if (net1l && net1r) {
      stamps.push({
        type: 'resistor',
        id: `${component.id}_top`,
        node1: graph.normalizeNet(net1l),
        node2: graph.normalizeNet(net1r),
        value: 0.01  // Near wire
      });
    }
    if (net2l && net2r) {
      stamps.push({
        type: 'resistor',
        id: `${component.id}_bottom`,
        node1: graph.normalizeNet(net2l),
        node2: graph.normalizeNet(net2r),
        value: 0.01  // Near wire
      });
    }

    // Button connection (top to bottom)
    // Only connected when pressed
    const resistance = pressed ? PRESSED_RESISTANCE : RELEASED_RESISTANCE;

    if (net1l && net2l) {
      stamps.push({
        type: 'resistor',
        id: `${component.id}_switch`,
        node1: graph.normalizeNet(net1l),
        node2: graph.normalizeNet(net2l),
        value: resistance
      });
    }

    return stamps;
  }
};

// Also export as default
export default PushbuttonSimulation;
