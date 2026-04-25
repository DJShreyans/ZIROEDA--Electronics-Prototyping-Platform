/**
 * @file esp32-devkit-v1/esp32-devkit-v1.sim.ts
 * @description
 * ESP32 DevKit V1 Simulation - MCU as just another component!
 * 
 * This is NOT special - it's just a component that:
 * - Has GPIO pins that can be inputs or outputs
 * - Can drive voltage on output pins (3.3V logic)
 * - Runs internal code (interpreted or simulated)
 * - Has peripherals (UART, I2C, SPI, ADC, PWM)
 * 
 * The ESP32 is treated equally with resistors, LEDs, and batteries.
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
 * ESP32 GPIO count
 */
const GPIO_COUNT = 40;

/**
 * ESP32 supply voltage
 */
const SUPPLY_VOLTAGE = 3.3;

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
const PULLUP_RESISTANCE = 45000;

/**
 * ESP32 clock frequency (Hz)
 */
const CLOCK_FREQUENCY = 240_000_000;

/**
 * ESP32 DevKit V1 pin definitions
 */
const ESP32_PINS: Record<string, PinDef> = {
  // Power pins
  '3V3': { name: '3.3V Power', role: 'power', voltage: 3.3 },
  'GND': { name: 'Ground', role: 'power', voltage: 0 },
  'GND.1': { name: 'Ground', role: 'power', voltage: 0 },
  'VIN': { name: '5V Input', role: 'power', voltage: 5 },
  'EN': { name: 'Enable', role: 'input' },

  // GPIO pins (directly mappable)
  'D0': { name: 'GPIO0', role: 'bidirectional' },
  'D2': { name: 'GPIO2', role: 'bidirectional', description: 'Built-in LED' },
  'D4': { name: 'GPIO4', role: 'bidirectional' },
  'D5': { name: 'GPIO5', role: 'bidirectional' },
  'D12': { name: 'GPIO12', role: 'bidirectional' },
  'D13': { name: 'GPIO13', role: 'bidirectional' },
  'D14': { name: 'GPIO14', role: 'bidirectional' },
  'D15': { name: 'GPIO15', role: 'bidirectional' },
  'D16': { name: 'GPIO16', role: 'bidirectional' },
  'D17': { name: 'GPIO17', role: 'bidirectional' },
  'D18': { name: 'GPIO18', role: 'bidirectional' },
  'D19': { name: 'GPIO19', role: 'bidirectional' },
  'D21': { name: 'GPIO21', role: 'bidirectional', description: 'I2C SDA' },
  'D22': { name: 'GPIO22', role: 'bidirectional', description: 'I2C SCL' },
  'D23': { name: 'GPIO23', role: 'bidirectional' },
  'D25': { name: 'GPIO25', role: 'bidirectional', description: 'DAC1' },
  'D26': { name: 'GPIO26', role: 'bidirectional', description: 'DAC2' },
  'D27': { name: 'GPIO27', role: 'bidirectional' },
  'D32': { name: 'GPIO32', role: 'bidirectional', description: 'ADC1_CH4' },
  'D33': { name: 'GPIO33', role: 'bidirectional', description: 'ADC1_CH5' },
  'D34': { name: 'GPIO34', role: 'input', description: 'Input only' },
  'D35': { name: 'GPIO35', role: 'input', description: 'Input only' },
  'VP': { name: 'GPIO36/VP', role: 'input', description: 'ADC1_CH0' },
  'VN': { name: 'GPIO39/VN', role: 'input', description: 'ADC1_CH3' },

  // UART pins
  'TX': { name: 'TX0', role: 'output' },
  'RX': { name: 'RX0', role: 'input' },
};

/**
 * ESP32 Simulation Instance State
 */
interface ESP32State {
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

  // Demo blink state
  blinkState: boolean;

  // Serial output buffer
  serialBuffer: string;
}

/**
 * Create initial ESP32 state
 */
function createInitialState(): ESP32State {
  const state: ESP32State = {
    gpio: new Uint8Array(GPIO_COUNT),
    gpioDir: new Uint8Array(GPIO_COUNT),
    gpioPullup: new Uint8Array(GPIO_COUNT),
    pwmDuty: new Uint8Array(GPIO_COUNT),
    currentCycle: 0,
    lastBlinkCycle: 0,
    blinkState: false,
    serialBuffer: ''
  };

  // Default: GPIO2 (built-in LED) as output
  state.gpioDir[2] = 1;  // OUTPUT

  return state;
}

/**
 * ESP32 DevKit V1 Component Simulation
 * 
 * This makes the ESP32 just another component in the circuit!
 * No special treatment - it generates stamps like any other component.
 */
export const Esp32DevkitV1Simulation: ComponentSimulation = {
  type: 'mcu',

  pins: ESP32_PINS,

  supplyVoltage: SUPPLY_VOLTAGE,

  defaultAttrs: {
    code: 'void setup() { pinMode(2, OUTPUT); }\nvoid loop() { digitalWrite(2, HIGH); delay(500); digitalWrite(2, LOW); delay(500); }'
  },

  /**
   * Create a simulation instance for this ESP32
   */
  createInstance(component: ComponentInstance): ComponentSimInstance {
    const state = createInitialState();

    return {
      componentId: component.id,
      state,

      /**
       * Execute simulation cycles
       * For now, this runs the demo blink on GPIO2
       * Future: interpret Arduino code
       */
      tick(cycles: number): void {
        state.currentCycle += cycles;

        // Demo: Blink GPIO2 every 500ms
        // 500ms at 240MHz = 120,000,000 cycles
        const blinkInterval = 120_000_000;

        if (state.currentCycle - state.lastBlinkCycle >= blinkInterval) {
          state.blinkState = !state.blinkState;
          state.gpio[2] = state.blinkState ? 1 : 0;
          state.lastBlinkCycle = state.currentCycle;
        }
      },

      /**
       * Get the current state of a pin
       */
      getPinState(pin: string | number): PinState {
        const pinNum = typeof pin === 'string'
          ? parseInt(pin.replace(/^D/, ''), 10)
          : pin;

        if (isNaN(pinNum) || pinNum < 0 || pinNum >= GPIO_COUNT) {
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
        const pinNum = typeof pin === 'string'
          ? parseInt(pin.replace(/^D/, ''), 10)
          : pin;

        if (isNaN(pinNum) || pinNum < 0 || pinNum >= GPIO_COUNT) return;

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
   * This is what makes ESP32 participate in circuit simulation!
   */
  getStamps(
    component: ComponentInstance,
    graph: ICircuitGraph,
    instanceState?: ESP32State
  ): ComponentStamp[] {
    const stamps: ComponentStamp[] = [];
    const state = instanceState || createInitialState();

    // Process each connected pin
    for (const pinName of component.connectedPins || []) {
      const netId = graph.getNetForPin(component.id, pinName);
      const normalizedNet = graph.normalizeNet(netId);

      // Skip power pins (handled elsewhere)
      if (pinName === 'GND' || pinName.startsWith('GND.')) continue;
      if (pinName === '3V3' || pinName === 'VIN') continue;
      if (pinName === 'EN') continue;

      // Extract GPIO number from pin name
      const pinNum = parseInt(pinName.replace(/^D/, ''), 10);
      if (isNaN(pinNum) || pinNum < 0 || pinNum >= GPIO_COUNT) continue;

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
export default Esp32DevkitV1Simulation;
