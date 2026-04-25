/**
 * @file arduino-uno/arduino-uno.sim.ts
 * @description
 * Arduino UNO Simulation - MCU as just another component!
 * 
 * The Arduino UNO is treated equally with resistors, LEDs, and batteries.
 * It has:
 * - Digital pins (D0-D13) that can be inputs or outputs
 * - Analog pins (A0-A5) that can read/write
 * - Power pins (5V, 3.3V, GND, VIN)
 * - PWM capable pins (D3, D5, D6, D9, D10, D11)
 * 
 * Uses ATmega328P running at 16MHz, 5V logic.
 */

import {
  ComponentSimulation,
  ComponentInstance,
  ComponentSimInstance,
  ComponentStamp,
  ICircuitGraph,
  PinState,
  PinDef
} from '../simulation/types';

/**
 * Arduino UNO GPIO count (D0-D13 + A0-A5 = 20)
 */
const GPIO_COUNT = 20;

/**
 * Arduino UNO supply voltage
 */
const SUPPLY_VOLTAGE = 5.0;

/**
 * GPIO output impedance (ohms)
 */
const OUTPUT_IMPEDANCE = 25;

/**
 * GPIO input impedance (ohms)
 */
const INPUT_IMPEDANCE = 10e6;

/**
 * Internal pullup resistance (ohms)
 */
const PULLUP_RESISTANCE = 20000;

/**
 * Clock frequency (Hz)
 */
const CLOCK_FREQUENCY = 16_000_000;

/**
 * Arduino UNO pin definitions
 */
const ARDUINO_UNO_PINS: Record<string, PinDef> = {
  // Power pins
  '5V': { name: '5V Power', role: 'power', voltage: 5 },
  '3.3V': { name: '3.3V Power', role: 'power', voltage: 3.3 },
  'GND': { name: 'Ground', role: 'power', voltage: 0 },
  'GND.1': { name: 'Ground', role: 'power', voltage: 0 },
  'GND.2': { name: 'Ground', role: 'power', voltage: 0 },
  'VIN': { name: '7-12V Input', role: 'power' },
  'RESET': { name: 'Reset', role: 'input' },
  'AREF': { name: 'Analog Reference', role: 'input' },

  // Digital pins
  '0': { name: 'D0/RX', role: 'bidirectional', description: 'Serial RX' },
  '1': { name: 'D1/TX', role: 'bidirectional', description: 'Serial TX' },
  '2': { name: 'D2', role: 'bidirectional', description: 'INT0' },
  '3': { name: 'D3', role: 'bidirectional', description: 'PWM, INT1' },
  '4': { name: 'D4', role: 'bidirectional' },
  '5': { name: 'D5', role: 'bidirectional', description: 'PWM' },
  '6': { name: 'D6', role: 'bidirectional', description: 'PWM' },
  '7': { name: 'D7', role: 'bidirectional' },
  '8': { name: 'D8', role: 'bidirectional' },
  '9': { name: 'D9', role: 'bidirectional', description: 'PWM' },
  '10': { name: 'D10', role: 'bidirectional', description: 'PWM, SS' },
  '11': { name: 'D11', role: 'bidirectional', description: 'PWM, MOSI' },
  '12': { name: 'D12', role: 'bidirectional', description: 'MISO' },
  '13': { name: 'D13', role: 'bidirectional', description: 'SCK, Built-in LED' },

  // Analog pins (can also be digital)
  'A0': { name: 'A0', role: 'bidirectional', description: 'ADC0' },
  'A1': { name: 'A1', role: 'bidirectional', description: 'ADC1' },
  'A2': { name: 'A2', role: 'bidirectional', description: 'ADC2' },
  'A3': { name: 'A3', role: 'bidirectional', description: 'ADC3' },
  'A4': { name: 'A4', role: 'bidirectional', description: 'ADC4, SDA' },
  'A5': { name: 'A5', role: 'bidirectional', description: 'ADC5, SCL' },
};

/**
 * Arduino UNO Simulation Instance State
 */
interface ArduinoUnoState {
  // GPIO state: 0 = LOW, 1 = HIGH
  gpio: Uint8Array;

  // GPIO direction: 0 = INPUT, 1 = OUTPUT
  gpioDir: Uint8Array;

  // GPIO pullup: 0 = disabled, 1 = enabled
  gpioPullup: Uint8Array;

  // PWM duty cycle (0-255) for each pin
  pwmDuty: Uint8Array;

  // Current cycle counter
  currentCycle: number;

  // Last blink toggle cycle (for demo)
  lastBlinkCycle: number;

  // Demo blink state (pin 13)
  blinkState: boolean;

  // Serial output buffer
  serialBuffer: string;
}

/**
 * Map pin name to index
 */
function pinNameToIndex(pinName: string): number {
  if (pinName.startsWith('A')) {
    const num = parseInt(pinName.substring(1), 10);
    return 14 + num; // A0=14, A1=15, etc.
  }
  const num = parseInt(pinName.replace(/^D/, ''), 10);
  return isNaN(num) ? -1 : num;
}

/**
 * Create initial Arduino UNO state
 */
function createInitialState(): ArduinoUnoState {
  const state: ArduinoUnoState = {
    gpio: new Uint8Array(GPIO_COUNT),
    gpioDir: new Uint8Array(GPIO_COUNT),
    gpioPullup: new Uint8Array(GPIO_COUNT),
    pwmDuty: new Uint8Array(GPIO_COUNT),
    currentCycle: 0,
    lastBlinkCycle: 0,
    blinkState: false,
    serialBuffer: ''
  };

  // Default: Pin 13 (built-in LED) as output
  state.gpioDir[13] = 1;  // OUTPUT

  return state;
}

/**
 * Arduino UNO Component Simulation
 * 
 * This makes the Arduino UNO just another component in the circuit!
 * No special treatment - it generates stamps like any other component.
 */
export const ArduinoUnoSimulation: ComponentSimulation = {
  type: 'mcu',

  pins: ARDUINO_UNO_PINS,

  supplyVoltage: SUPPLY_VOLTAGE,

  defaultAttrs: {
    code: 'void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); delay(1000); digitalWrite(13, LOW); delay(1000); }'
  },

  /**
   * Create a simulation instance for this Arduino
   */
  createInstance(component: ComponentInstance): ComponentSimInstance {
    const state = createInitialState();

    return {
      componentId: component.id,
      state,

      /**
       * Execute simulation cycles
       * For now, this runs the demo blink on pin 13
       * Future: interpret using avr8js
       */
      tick(cycles: number): void {
        state.currentCycle += cycles;

        // Demo: Blink pin 13 every 1 second
        // 1s at 16MHz = 16,000,000 cycles
        const blinkInterval = 16_000_000;

        if (state.currentCycle - state.lastBlinkCycle >= blinkInterval) {
          state.blinkState = !state.blinkState;
          state.gpio[13] = state.blinkState ? 1 : 0;
          state.lastBlinkCycle = state.currentCycle;
        }
      },

      /**
       * Get the current state of a pin
       */
      getPinState(pin: string | number): PinState {
        const pinNum = typeof pin === 'string' ? pinNameToIndex(pin) : pin;

        if (pinNum < 0 || pinNum >= GPIO_COUNT) {
          return { mode: 'input', value: 0, voltage: 0 };
        }

        const isOutput = state.gpioDir[pinNum] === 1;
        const value = state.gpio[pinNum];

        return {
          mode: isOutput ? 'output' : (state.gpioPullup[pinNum] ? 'pullup' : 'input'),
          value: value,
          voltage: isOutput ? (value ? SUPPLY_VOLTAGE : 0) : 0
        };
      },

      /**
       * Set a pin state (for external inputs)
       */
      setPinState(pin: string | number, newState: Partial<PinState>): void {
        const pinNum = typeof pin === 'string' ? pinNameToIndex(pin) : pin;

        if (pinNum < 0 || pinNum >= GPIO_COUNT) return;

        if (newState.value !== undefined) {
          state.gpio[pinNum] = newState.value ? 1 : 0;
        }
        if (newState.mode !== undefined) {
          state.gpioDir[pinNum] = newState.mode === 'output' ? 1 : 0;
          if (newState.mode === 'pullup') {
            state.gpioPullup[pinNum] = 1;
          }
        }
      },

      /**
       * Reset to initial state
       */
      reset(): void {
        Object.assign(state, createInitialState());
      }
    };
  },

  /**
   * Generate MNA stamps for connected pins
   */
  getStamps(
    component: ComponentInstance,
    graph: ICircuitGraph,
    instanceState?: ArduinoUnoState
  ): ComponentStamp[] {
    const stamps: ComponentStamp[] = [];
    const state = instanceState || createInitialState();

    // Process each connected pin
    for (const pinName of component.connectedPins || []) {
      const netId = graph.getNetForPin(component.id, pinName);
      const normalizedNet = graph.normalizeNet(netId);

      // Skip power pins (handled elsewhere)
      if (pinName === 'GND' || pinName.startsWith('GND.')) continue;
      if (pinName === '5V' || pinName === '3.3V' || pinName === 'VIN') continue;
      if (pinName === 'RESET' || pinName === 'AREF') continue;

      const pinNum = pinNameToIndex(pinName);
      if (pinNum < 0 || pinNum >= GPIO_COUNT) continue;

      const isOutput = state.gpioDir[pinNum] === 1;
      const value = state.gpio[pinNum];
      const hasPullup = state.gpioPullup[pinNum] === 1;

      if (isOutput) {
        // Output pin: voltage source with output impedance
        stamps.push({
          type: 'mcu_output',
          id: `${component.id}:${pinName}`,
          node: normalizedNet,
          value: value ? SUPPLY_VOLTAGE : 0,
          resistance: OUTPUT_IMPEDANCE
        });
      } else if (hasPullup) {
        // Input with pullup
        stamps.push({
          type: 'mcu_pullup',
          id: `${component.id}:${pinName}`,
          node: normalizedNet,
          vcc: SUPPLY_VOLTAGE,
          resistance: PULLUP_RESISTANCE
        });
      } else {
        // High-impedance input
        stamps.push({
          type: 'mcu_input',
          id: `${component.id}:${pinName}`,
          node: normalizedNet,
          resistance: INPUT_IMPEDANCE
        });
      }
    }

    return stamps;
  }
};

// Also export as default
export default ArduinoUnoSimulation;
