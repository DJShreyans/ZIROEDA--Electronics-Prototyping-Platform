/**
 * @file ESP32Runner.ts
 * @description
 * ESP32 simulation runner using the esp32js emulator.
 * Provides the same interface as AVRRunner for ZiroEDA integration.
 */

// Import from esp32js - we'll link this as a local package
// For now, inline the core functionality we need

import type { I2CDevice } from './I2CDevice';
import type { SSD1306 } from './SSD1306';

// ESP32 Pin Mode constants (matching Arduino)
export const ESP32_INPUT = 0x0;
export const ESP32_OUTPUT = 0x1;
export const ESP32_INPUT_PULLUP = 0x2;
export const ESP32_INPUT_PULLDOWN = 0x3;

export const ESP32_LOW = 0;
export const ESP32_HIGH = 1;

/**
 * ESP32 GPIO Controller (simplified for simulation)
 */
class ESP32GPIO {
    private pinModes: Map<number, number> = new Map();
    private pinStates: Map<number, number> = new Map();
    private pinPWM: Map<number, number> = new Map(); // duty cycle 0-255
    private callbacks: Array<(pin: number, value: number) => void> = [];

    setPinMode(pin: number, mode: number): void {
        this.pinModes.set(pin, mode);
        if (mode === ESP32_OUTPUT) {
            this.pinStates.set(pin, 0);
        }
    }

    digitalWrite(pin: number, value: number): void {
        const oldValue = this.pinStates.get(pin) ?? 0;
        this.pinStates.set(pin, value ? 1 : 0);
        this.pinPWM.set(pin, value ? 255 : 0);

        if (oldValue !== (value ? 1 : 0)) {
            this.notifyChange(pin, value ? 1 : 0);
        }
    }

    digitalRead(pin: number): number {
        return this.pinStates.get(pin) ?? 0;
    }

    analogWrite(pin: number, value: number): void {
        this.pinPWM.set(pin, Math.max(0, Math.min(255, value)));
        this.pinStates.set(pin, value > 0 ? 1 : 0);
        this.notifyChange(pin, value > 0 ? 1 : 0);
    }

    getPinDutyCycle(pin: number): number {
        return (this.pinPWM.get(pin) ?? 0) / 255;
    }

    getPinState(pin: number): number {
        return this.pinStates.get(pin) ?? 0;
    }

    setInput(pin: number, value: number): void {
        this.pinStates.set(pin, value ? 1 : 0);
        this.notifyChange(pin, value ? 1 : 0);
    }

    addListener(callback: (pin: number, value: number) => void): void {
        this.callbacks.push(callback);
    }

    private notifyChange(pin: number, value: number): void {
        this.callbacks.forEach(cb => cb(pin, value));
    }

    reset(): void {
        this.pinModes.clear();
        this.pinStates.clear();
        this.pinPWM.clear();
    }
}

/**
 * ESP32 UART Controller (simplified)
 */
class ESP32UART {
    private baudRate: number = 115200;
    public onTransmit: (byte: number) => void = () => { };
    private rxBuffer: number[] = [];

    begin(baud: number = 115200): void {
        this.baudRate = baud;
    }

    write(byte: number): void {
        this.onTransmit(byte);
    }

    print(str: string): void {
        for (const char of str) {
            this.write(char.charCodeAt(0));
        }
    }

    println(str: string = ''): void {
        this.print(str + '\r\n');
    }

    receive(data: Uint8Array): void {
        for (const byte of data) {
            this.rxBuffer.push(byte);
        }
    }

    available(): number {
        return this.rxBuffer.length;
    }

    read(): number {
        return this.rxBuffer.shift() ?? -1;
    }
}

/**
 * ESP32 ADC Controller (simplified)
 */
class ESP32ADC {
    private channelValues: Map<number, number> = new Map();

    setChannelValue(channel: number, voltage: number): void {
        // ESP32 ADC is 12-bit (0-4095) for 0-3.3V
        const adcValue = Math.round((voltage / 3.3) * 4095);
        this.channelValues.set(channel, Math.max(0, Math.min(4095, adcValue)));
    }

    read(channel: number): number {
        return this.channelValues.get(channel) ?? 0;
    }

    getVoltage(channel: number): number {
        const value = this.channelValues.get(channel) ?? 0;
        return (value / 4095) * 3.3;
    }
}

/**
 * ESP32Runner - Main simulation runner for ESP32
 * 
 * Provides AVRRunner-compatible interface for ZiroEDA
 */
export class ESP32Runner {
    readonly gpio: ESP32GPIO;
    readonly uart: ESP32UART;
    readonly adc: ESP32ADC;

    public onSerialOutput: (byte: number) => void = () => { };

    private i2cDevices: I2CDevice[] = [];
    private millis_start: number;
    private currentCycle: number = 0;
    private running: boolean = false;

    // Pin mapping: ESP32 GPIO to ADC channel
    private static readonly ADC_PIN_MAP: Record<number, number> = {
        36: 0, 39: 3, 34: 6, 35: 7, 32: 4, 33: 5,
        25: 18, 26: 19, 27: 17, 14: 16, 12: 15, 13: 14,
        4: 10, 2: 12, 15: 13
    };

    // Demo simulation state (for testing before full code interpretation)
    private demoBlinkState: boolean = false;
    private lastBlinkCycle: number = 0;
    private blinkIntervalCycles: number = 240000 * 500; // 500ms at 240MHz

    constructor() {
        this.gpio = new ESP32GPIO();
        this.uart = new ESP32UART();
        this.adc = new ESP32ADC();
        this.millis_start = Date.now();

        // Wire up UART to serial output
        this.uart.onTransmit = (byte) => this.onSerialOutput(byte);

        // Initialize built-in LED pin as output
        this.gpio.setPinMode(2, ESP32_OUTPUT);

        // Send startup message
        setTimeout(() => {
            this.uart.println("[ESP32] Simulation started - Demo blink on GPIO2");
        }, 100);
    }

    /**
     * Execute simulation for given number of cycles
     * @param cycles Number of CPU cycles to simulate
     */
    execute(cycles: number): void {
        // For ESP32, we simulate at approximately 240MHz
        // Each cycle is roughly 4.17ns
        this.currentCycle += cycles;

        // Demo: Blink pin 2 (built-in LED on most ESP32 boards)
        // This simulates a basic blink sketch until we have full code interpretation
        if (this.currentCycle - this.lastBlinkCycle >= this.blinkIntervalCycles) {
            this.demoBlinkState = !this.demoBlinkState;
            this.gpio.digitalWrite(2, this.demoBlinkState ? 1 : 0);
            this.lastBlinkCycle = this.currentCycle;

            // Send serial debug output
            // this.uart.println(`[ESP32] LED ${this.demoBlinkState ? 'ON' : 'OFF'}`);
        }
    }


    /**
     * Get the current simulation time in milliseconds
     */
    millis(): number {
        return Date.now() - this.millis_start;
    }

    /**
     * Set a digital input pin state
     */
    setPin(pin: number, state: boolean): void {
        this.gpio.setInput(pin, state ? 1 : 0);
    }

    /**
     * Set an analog input voltage (0-3.3V)
     */
    setAnalogInput(pin: number, voltage: number): void {
        const channel = ESP32Runner.ADC_PIN_MAP[pin];
        if (channel !== undefined) {
            this.adc.setChannelValue(channel, voltage);
        }
    }

    /**
     * Get pin state (0 or 1)
     */
    getPinState(pin: number): number {
        return this.gpio.getPinState(pin);
    }

    /**
     * Get pin duty cycle (0.0 to 1.0)
     */
    getPinDutyCycle(pin: number): number {
        return this.gpio.getPinDutyCycle(pin);
    }

    /**
     * Get pin pulse width (for servo control, etc.)
     */
    getPinPulseWidth(pin: number): number {
        // PWM at default 5kHz, calculate width from duty cycle
        const duty = this.gpio.getPinDutyCycle(pin);
        return duty * (1 / 5000); // Period / duty
    }

    /**
     * Attach an I2C device
     */
    attachI2C(device: I2CDevice): void {
        this.i2cDevices.push(device);
    }

    /**
     * Attach OLED display
     */
    attachOLED(ssd1306: SSD1306): void {
        this.attachI2C(ssd1306);
    }

    /**
     * Attach pin listener for NeoPixels, etc.
     */
    attachPinListener(pin: number, callback: (state: boolean) => void): void {
        this.gpio.addListener((p, value) => {
            if (p === pin) {
                callback(value === 1);
            }
        });
    }

    /**
     * NeoPixel support (stub for now)
     */
    attachNeoPixel(pin: number): void {
        // TODO: Implement NeoPixel decoder
        console.log(`[ESP32Runner] NeoPixel attached on pin ${pin}`);
    }

    /**
     * Reset the emulator
     */
    reset(): void {
        this.gpio.reset();
        this.currentCycle = 0;
        this.millis_start = Date.now();
    }

    /**
     * Stop the simulation
     */
    stop(): void {
        this.running = false;
    }

    /**
     * Start the simulation
     */
    start(): void {
        this.running = true;
    }

    /**
     * Check if running
     */
    isRunning(): boolean {
        return this.running;
    }
}

export default ESP32Runner;
