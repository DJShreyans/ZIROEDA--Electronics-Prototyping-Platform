import { CircuitComponent } from '@/types';
import { CircuitSimulator } from '../core/Simulator';

export type ComponentMapping = {
    update: (
        component: CircuitComponent,
        element: any, // Using any for the raw Web Component
        simulator: CircuitSimulator
    ) => void;
    reset?: (
        component: CircuitComponent,
        element: any
    ) => void;
    onInput?: (
        component: CircuitComponent,
        element: any,
        simulator: CircuitSimulator,
        isDown: boolean
    ) => void;
    onEvent?: (
        component: CircuitComponent,
        element: any,
        simulator: CircuitSimulator,
        eventName: string,
        detail: any
    ) => void;
};

export const COMPONENT_MAPPINGS: Record<string, ComponentMapping> = {
    // --- Arduino Uno ---
    'arduino_uno': {
        update: (comp, el, simulator) => {
            // Power LED always on
            if (el.ledPower !== true) {
                el.ledPower = true;
            }

            // LED 13 (Built-in) - Port B, Bit 5
            const led13State = simulator.getPinVoltage(comp.id, '13') > 2.5;
            if (el.led13 !== led13State) el.led13 = led13State;

            // TX/RX LEDs (Pins 1 and 0)
            const txState = simulator.getPinVoltage(comp.id, '1') > 2.5; // TX
            const rxState = simulator.getPinVoltage(comp.id, '0') > 2.5; // RX

            if (el.ledTX !== txState) el.ledTX = txState;
            if (el.ledRX !== rxState) el.ledRX = rxState;
        },
        reset: (comp, el) => {
            el.ledPower = false;
            el.led13 = false;
            el.ledTX = false;
            el.ledRX = false;
        }
    },
    'wokwi-arduino-uno': { update: (c, e, s) => COMPONENT_MAPPINGS['arduino_uno'].update(c, e, s), reset: (c, e) => COMPONENT_MAPPINGS['arduino_uno'].reset?.(c, e) },

    // --- Arduino Nano ---
    'arduino_nano': {
        update: (comp, el, simulator) => {
            COMPONENT_MAPPINGS['arduino_uno'].update(comp, el, simulator);
        },
        reset: (c, e) => COMPONENT_MAPPINGS['arduino_uno'].reset?.(c, e)
    },
    'wokwi-arduino-nano': { update: (c, e, s) => COMPONENT_MAPPINGS['arduino_nano'].update(c, e, s), reset: (c, e) => COMPONENT_MAPPINGS['arduino_nano'].reset?.(c, e) },

    // --- Arduino Mega ---
    'arduino_mega': {
        update: (comp, el, simulator) => {
            COMPONENT_MAPPINGS['arduino_uno'].update(comp, el, simulator);
        },
        reset: (c, e) => COMPONENT_MAPPINGS['arduino_uno'].reset?.(c, e)
    },
    'wokwi-arduino-mega': { update: (c, e, s) => COMPONENT_MAPPINGS['arduino_mega'].update(c, e, s), reset: (c, e) => COMPONENT_MAPPINGS['arduino_mega'].reset?.(c, e) },

    // --- LEDs ---
    'led': {
        update: (comp, el, simulator) => {
            // First, try to get brightness from analog engine (current-based)
            const analogBrightness = simulator.getLedBrightness(comp.id);

            let isLit = false;
            let brightness = 0;

            if (analogBrightness !== null && analogBrightness !== undefined) {
                // Use analog engine's current-based brightness
                isLit = analogBrightness > 0.01;
                brightness = analogBrightness;
            } else {
                // Fallback to voltage/PWM-based check for non-analog circuits
                const anodeV = simulator.getPinVoltage(comp.id, 'anode') || simulator.getPinVoltage(comp.id, 'A') || simulator.getPinVoltage(comp.id, '1') || 0;
                const cathodeV = simulator.getPinVoltage(comp.id, 'cathode') || simulator.getPinVoltage(comp.id, 'C') || simulator.getPinVoltage(comp.id, '2') || 0;
                const duty = simulator.getPinDutyCycle(comp.id, 'anode') || simulator.getPinDutyCycle(comp.id, 'A') || simulator.getPinDutyCycle(comp.id, '1') || 0;

                if (duty > 0.01) {
                    isLit = true;
                    brightness = duty;
                } else {
                    const vDiff = Math.abs(anodeV - cathodeV);
                    if (vDiff > 1.8) {
                        isLit = true;
                        brightness = 1.0;
                    }
                }
            }

            if (el) {
                if (el.value !== isLit) el.value = isLit;
                if (el.brightness !== brightness) el.brightness = brightness;
            }
        },
        reset: (comp, el) => {
            el.value = false;
            el.brightness = 0;
        }
    },
    'wokwi-led': { update: (c, e, s) => COMPONENT_MAPPINGS['led'].update(c, e, s), reset: (c, e) => COMPONENT_MAPPINGS['led'].reset?.(c, e) },

    // --- LCD 1602 ---
    'lcd1602': {
        update: (comp, el, simulator) => {
            const lcdBuffer = simulator.getLCDBuffer();
            if (lcdBuffer) {
                const fullText = lcdBuffer.join('\n');
                if (el.text !== fullText) {
                    el.text = fullText;
                    if (!el.backlight) {
                        el.color = 'black';
                        el.background = 'green';
                        el.backlight = true;
                        el.cursor = false;
                        el.blink = false;
                    }
                }
            }
        },
        reset: (comp, el) => {
            el.text = '';
            el.backlight = false;
            el.cursor = false;
            el.blink = false;
        }
    },
    'wokwi-lcd1602': { update: (c, e, s) => COMPONENT_MAPPINGS['lcd1602'].update(c, e, s), reset: (c, e) => COMPONENT_MAPPINGS['lcd1602'].reset?.(c, e) },

    // --- OLED (SSD1306) ---
    'oled': {
        update: (comp, el, simulator) => {
            const buffer = simulator.getOLEDFrame();
            if (buffer) {
                // Convert 1-bit vertical page buffer to RGBA ImageData
                const width = 128;
                const height = 64;
                const rgbaBuffer = new Uint8ClampedArray(width * height * 4);

                for (let i = 0; i < 1024; i++) {
                    const byte = buffer[i];
                    const page = Math.floor(i / 128);
                    const col = i % 128;

                    for (let bit = 0; bit < 8; bit++) {
                        const pixelOn = (byte >> bit) & 1;
                        const y = page * 8 + bit;
                        const x = col;

                        // Safety check
                        if (y < height && x < width) {
                            const index = (y * width + x) * 4;
                            if (pixelOn) {
                                rgbaBuffer[index] = 0;     // R
                                rgbaBuffer[index + 1] = 255; // G
                                rgbaBuffer[index + 2] = 255; // B (Cyan)
                                rgbaBuffer[index + 3] = 255; // A
                            } else {
                                rgbaBuffer[index] = 0;
                                rgbaBuffer[index + 1] = 0;
                                rgbaBuffer[index + 2] = 0;
                                rgbaBuffer[index + 3] = 255; // Opaque Black
                            }
                        }
                    }
                }

                el.imageData = new ImageData(rgbaBuffer, width, height);
                if (el.redraw) el.redraw();
            }
        },
        reset: (comp, el) => {
            if (el.imageData) {
                // Create transparent black image data
                const width = 128;
                const height = 64;
                el.imageData = new ImageData(new Uint8ClampedArray(width * height * 4), width, height);
                el.redraw?.();
            }
        }
    },
    'wokwi-ssd1306': { update: (c, e, s) => COMPONENT_MAPPINGS['oled'].update(c, e, s), reset: (c, e) => COMPONENT_MAPPINGS['oled'].reset?.(c, e) },

    // --- Pushbutton ---
    'pushbutton': {
        update: () => { },
        onEvent: (comp, el, simulator, name, detail) => {
            if (name === 'input' || name === 'change' || name === 'mousedown' || name === 'mouseup' || name === 'pointerdown' || name === 'pointerup' || name === 'button-press') {
                let isDown = false;

                // Fix: Check if el exists (it might be null from SimulationService)
                if (el) {
                    isDown = el.down || el.value === true || el.value === 'true';
                }
                if (name === 'mousedown' || name === 'pointerdown') isDown = true;
                if (name === 'mouseup' || name === 'pointerup') isDown = false;
                if (detail && typeof detail.pressed === 'boolean') isDown = detail.pressed;

                const pins = ['1.l', '1.r', '2.l', '2.r'];
                if (isDown) {
                    let hasGND = false;
                    let hasVCC = false;
                    for (const pin of pins) {
                        const v = simulator.getPinVoltage(comp.id, pin);
                        if (v < 0.5) hasGND = true;
                        if (v > 4.0) hasVCC = true;
                    }
                    let targetState = false;
                    if (hasGND) targetState = false;
                    else if (hasVCC) targetState = true;
                    pins.forEach(pin => simulator.setInput(comp.id, pin, targetState));
                } else {
                    let hasGND = false;
                    let hasVCC = false;
                    for (const pin of pins) {
                        const v = simulator.getPinVoltage(comp.id, pin);
                        if (v < 0.5) hasGND = true;
                        if (v > 4.0) hasVCC = true;
                    }
                    let releaseState = true;
                    if (hasGND) releaseState = true;
                    else if (hasVCC) releaseState = false;
                    pins.forEach(pin => simulator.setInput(comp.id, pin, releaseState));
                }
            }
        }
    },
    'wokwi-pushbutton': { update: () => { }, onEvent: (c, e, s, n, d) => COMPONENT_MAPPINGS['pushbutton'].onEvent!(c, e, s, n, d) },

    // --- NeoPixel ---
    'wokwi-neopixel': {
        update: (comp, el, simulator) => {
            const state = simulator.getNeoPixelState(comp.id);
            if (state && state.length > 0) {
                const c = state[0];
                const r = ((c >> 16) & 0xFF) / 255;
                const g = ((c >> 8) & 0xFF) / 255;
                const b = (c & 0xFF) / 255;

                if (el.r !== r) el.r = r;
                if (el.g !== g) el.g = g;
                if (el.b !== b) el.b = b;

                // Add "Glow" effect for perceived brightness
                const intensity = (r + g + b) / 3;
                if (intensity > 0) {
                    const glowColor = `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, 0.8)`;
                    el.style.filter = `drop-shadow(0 0 ${4 + intensity * 6}px ${glowColor})`;
                } else {
                    el.style.filter = 'none';
                }
            } else {
                if (el.r !== 0) el.r = 0;
                if (el.g !== 0) el.g = 0;
                if (el.b !== 0) el.b = 0;
                el.style.filter = 'none';
            }
        },
        reset: (comp, el) => {
            el.r = 0;
            el.g = 0;
            el.b = 0;
            el.style.filter = 'none';
        }
    },
    'neopixel': { update: (c, e, s) => COMPONENT_MAPPINGS['wokwi-neopixel'].update(c, e, s), reset: (c, e) => COMPONENT_MAPPINGS['wokwi-neopixel'].reset?.(c, e) },

    // --- 7-Segment Display ---
    // Supports multiplexed displays: only updates when COM pin is active (LOW for common cathode)
    'wokwi-7segment': {
        update: (comp, el, simulator) => {
            // For Common Cathode: COM must be LOW (0V) to be active
            // For Common Anode: COM must be HIGH (5V) to be active
            const com1 = simulator.getPinVoltage(comp.id, 'COM.1');
            const com2 = simulator.getPinVoltage(comp.id, 'COM.2');
            // Use max: if EITHER COM is HIGH, digit is inactive (handles unconnected COM.2 = 0V)
            const comV = Math.max(com1, com2);

            // Check if this display's COM pin is active (LOW for common cathode)
            // If COM is HIGH (>2.5V), this digit is NOT being addressed - skip update
            // This allows multiplexing to work: only update when this digit is selected
            if (comV > 2.5) {
                // COM is HIGH = digit not active, "latch" the last valid state
                return;
            }

            const segments = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP'];
            const segmentValues = segments.map(seg => {
                const segV = simulator.getPinVoltage(comp.id, seg);
                // For Common Cathode: segment is ON when segment pin is HIGH (>2.5V)
                return segV > 2.5 ? 1 : 0;
            });

            // Set individual segment properties if the element supports them
            if (el) {
                el.a = segmentValues[0] > 0.5;
                el.b = segmentValues[1] > 0.5;
                el.c = segmentValues[2] > 0.5;
                el.d = segmentValues[3] > 0.5;
                el.e = segmentValues[4] > 0.5;
                el.f = segmentValues[5] > 0.5;
                el.g = segmentValues[6] > 0.5;
                el.dot = segmentValues[7] > 0.5;

                el.values = segmentValues;
            }
        },
        reset: (comp, el) => {
            if (el) {
                ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dot'].forEach(p => el[p] = false);
                el.values = [0, 0, 0, 0, 0, 0, 0, 0];
            }
        }
    },

    // --- Flame Sensor ---
    'flame_sensor': {
        update: () => { },
        onEvent: (comp, el, simulator, name, detail) => {
            // Event detail contains { voltage: number, analogValue: number } derived from overlay distance
            if (name === 'mousedown' || name === 'mouseup' || name === 'input') {
                // Default to "Safe" (High Voltage/Resistance) if no detail
                const voltage = detail?.voltage ?? (name === 'mousedown' ? 0.2 : 4.8);

                // AOUT: Analog Output (Inverse to intensity)
                // Flame near -> Low Voltage. Flame far -> High Voltage.
                simulator.setAnalogInput(comp.id, 'AOUT', voltage);

                // DOUT: Digital Output
                // Comparator Logic: If Voltage < Threshold (e.g. 2.5V), Output LOW (Flame Detected). Else HIGH.
                const threshold = 2.5;
                const isDetected = voltage < threshold;
                // Active Low: Detected -> LOW (false), Safe -> HIGH (true)
                simulator.setInput(comp.id, 'DOUT', !isDetected);
            }
        }
    },
    'wokwi-flame-sensor': { update: (c, e, s) => { }, onEvent: (c, e, s, n, d) => COMPONENT_MAPPINGS['flame_sensor'].onEvent!(c, e, s, n, d) },

    // --- Servo Motor ---
    'wokwi-servo': {
        update: (comp, el, simulator) => {
            const pw = simulator.getPinPulseWidth(comp.id, 'PWM') || 0;

            // Standard hobby servo: 1ms to 2ms
            if (pw < 0.0004) return;

            const angle = ((pw - 0.001) / 0.001) * 180;
            const finalAngle = Math.max(0, Math.min(180, Math.round(angle)));

            if (!isNaN(finalAngle)) {
                if (el.angle !== finalAngle) el.angle = finalAngle;
                if (el.getAttribute('angle') !== String(finalAngle)) {
                    el.setAttribute('angle', String(finalAngle));
                }
            }
        },
        reset: (comp, el) => {
            if (el) {
                el.angle = 0;
                el.setAttribute('angle', '0');
            }
        }
    },

    // --- Gas Sensor ---
    'gas_sensor': {
        update: () => { },
        onEvent: (comp, el, simulator, name, detail) => {
            if (name === 'input' && detail?.value !== undefined) {
                // Clamp min to 0.1 PPM
                const ppm = Math.max(0.1, detail.value);

                // User provided specs:
                // Baseline (Clean Air) ~ 100-150 raw (approx 0.5V - 0.75V)
                // Max ~ 1023 raw (5V)
                // Relationship is Logarithmic.

                // Map Log10(PPM) range:
                // Min: 0.1 PPM (-1 log) -> 0.5V (Baseline)
                // Max: 100,000 PPM (5 log) -> 5.0V (Saturation)

                const minLog = -1; // log10(0.1)
                const maxLog = 5;  // log10(100000)
                const logRange = maxLog - minLog; // 6

                const minVolts = 0.5;
                const maxVolts = 5.0;
                const voltRange = maxVolts - minVolts; // 4.5

                const logVal = Math.log(ppm) / Math.LN10;
                const normalizedPos = (logVal - minLog) / logRange; // 0.0 to 1.0

                // Calculate final voltage clamped to 0-5V
                const calculatedVoltage = minVolts + (normalizedPos * voltRange);
                const voltage = Math.max(0, Math.min(5, calculatedVoltage));

                simulator.setAnalogInput(comp.id, 'AOUT', voltage);

                // Digital Output (DO) Logic
                // Acts as a threshold detector. Active LOW when Gas > Threshold.
                // Default threshold mentioned is 4.4V (which is very high, ~900 raw).
                // We'll calculate a default based on "High Concentration" (raw 400-700 -> ~2.0V - 3.4V).
                // Use attribute 'threshold' if present (in Volts).
                let threshold = 2.0; // Default to ~400 raw
                if (comp.attrs && comp.attrs.threshold) {
                    const t = parseFloat(String(comp.attrs.threshold));
                    if (!isNaN(t)) threshold = t;
                }

                const isDetected = voltage > threshold;

                // DOUT is Active LOW: 
                // Detected (Voltage > Threshold) -> LOW (0V)
                // Not Detected -> HIGH (5V)
                simulator.setInput(comp.id, 'DOUT', !isDetected);

                if (el) {
                    el.ledPower = true;
                    el.ledD0 = isDetected; // LED ON when detected
                }
            }
        }
    },
    'wokwi-gas-sensor': { update: (c, e, s) => { }, onEvent: (c, e, s, n, d) => COMPONENT_MAPPINGS['gas_sensor'].onEvent!(c, e, s, n, d) },

    // --- Sound Sensor ---
    'sound_sensor': {
        update: () => { },
        onEvent: (comp, el, simulator, name, detail) => {
            if (name === 'input' && detail?.value !== undefined) {
                const val = detail.value; // 0-1023
                const voltage = (val / 1023) * 5.0;

                simulator.setAnalogInput(comp.id, 'AOUT', voltage);

                // Digital High when sound exceeds threshold
                // Assuming threshold is set via potentiometer (simulated fixed here or dynamic)
                const threshold = 2.5;
                const isDetected = voltage > threshold;
                simulator.setInput(comp.id, 'DOUT', isDetected);

                if (el) {
                    // BigSoundSensor has led1 (power) and led2 (signal)
                    if ('led1' in el) el.led1 = true;
                    if ('led2' in el) el.led2 = isDetected;
                }
            }
        }
    },
    'wokwi-big-sound-sensor': { update: (c, e, s) => { }, onEvent: (c, e, s, n, d) => COMPONENT_MAPPINGS['sound_sensor'].onEvent!(c, e, s, n, d) },
    'wokwi-small-sound-sensor': { update: (c, e, s) => { }, onEvent: (c, e, s, n, d) => COMPONENT_MAPPINGS['sound_sensor'].onEvent!(c, e, s, n, d) },

    // --- Analog Joystick ---
    'analog_joystick': {
        update: () => { },
        onEvent: (comp, el, simulator, name, detail) => {
            // Element updates xValue/yValue (-1 to 1) on interaction
            // We read from 'detail' because 'el' might be null in simulation service
            // (Enriched by ComponentLayer)

            const d = detail || {};

            // Allow reading from EL if available (direct DOM), otherwise detail
            const xVal = d.xValue ?? (el ? el.xValue : 0);
            const yVal = d.yValue ?? (el ? el.yValue : 0);
            const isPressed = d.pressed ?? (el ? el.pressed : false);

            // Map -1..1 to 0..5V
            const xV = ((xVal || 0) + 1) / 2 * 5.0;
            const yV = ((yVal || 0) + 1) / 2 * 5.0;

            simulator.setAnalogInput(comp.id, 'HORZ', xV);
            simulator.setAnalogInput(comp.id, 'VERT', yV);

            // SEL is Active Low boolean (Pressed -> Low/False, Released -> High/True)
            simulator.setInput(comp.id, 'SEL', !isPressed);
        }
    },
    'wokwi-analog-joystick': { update: (c, e, s) => { }, onEvent: (c, e, s, n, d) => COMPONENT_MAPPINGS['analog_joystick'].onEvent!(c, e, s, n, d) },

    // --- LCD 20x4 ---
    'wokwi-lcd2004': {
        update: (comp, el, simulator) => {
            // Reuse LCD1602 update logic, assuming simulator buffer adapts
            COMPONENT_MAPPINGS['lcd1602'].update(comp, el, simulator);
        },
        reset: (comp, el) => COMPONENT_MAPPINGS['lcd1602'].reset?.(comp, el)
    },
    // --- Relay Module ---
    'wokwi-relay': {
        update: (comp, el, simulator) => {
            const inV = simulator.getPinVoltage(comp.id, 'IN');
            const isActive = inV > 2.5;
            if (el.signal !== isActive) el.signal = isActive;
        },
        reset: (comp, el) => {
            el.signal = false;
        }
    },

    // --- RGB LED ---
    'wokwi-rgb-led': {
        update: (comp, el, simulator) => {
            // Check Common Anode or Cathode? Usually assumes cathode (ground) or handles internally.
            // We just feed the R, G, B inputs.
            const r = simulator.getPinDutyCycle(comp.id, 'R');
            const g = simulator.getPinDutyCycle(comp.id, 'G');
            const b = simulator.getPinDutyCycle(comp.id, 'B');

            // If PWM not active, check voltages
            // If PWM is 0, it might just be digital high/low
            const rV = r > 0 ? r : (simulator.getPinVoltage(comp.id, 'R') > 2.5 ? 1 : 0);
            const gV = g > 0 ? g : (simulator.getPinVoltage(comp.id, 'G') > 2.5 ? 1 : 0);
            const bV = b > 0 ? b : (simulator.getPinVoltage(comp.id, 'B') > 2.5 ? 1 : 0);

            // Element expects 0-1? or 0-255? 
            // Most wokwi elements use 0-1 for brightness/color components.
            el.ledRed = rV;
            el.ledGreen = gV;
            el.ledBlue = bV;
        },
        reset: (comp, el) => {
            el.ledRed = 0;
            el.ledGreen = 0;
            el.ledBlue = 0;
        }
    },

    // --- NTC Temperature Sensor ---
    'wokwi-ntc-temperature-sensor': {
        update: () => { },
        onEvent: (comp, el, simulator, name, detail) => {
            if (name === 'input') {
                const tempC = detail.temperature ?? 24;

                // Realistic NTC Simulation (Steinhart-Hart / Beta Parameter)
                // Module: KY-013 typical config (NTC to GND, 10k Pull-up to 5V)
                // Result: High Temp = Low Voltage, Low Temp = High Voltage.

                const R0 = 10000;   // 10k Ohm at 25C
                const T0 = 298.15;  // 25 degrees C in Kelvin
                const Beta = 3950;  // Typical Beta value
                const R_series = 10000; // 10k Series Resistor

                const tempK = tempC + 273.15;

                // Calculate NTC Resistance
                const targetR = R0 * Math.exp(Beta * (1 / tempK - 1 / T0));

                // Calculate Voltage Divider Output (Vout across NTC)
                // Vout = Vcc * (R_ntc / (R_ntc + R_series))
                const voltage = 5.0 * (targetR / (targetR + R_series));

                simulator.setAnalogInput(comp.id, 'OUT', voltage);
            }
        }
    },

    // --- IR Obstacle Sensor ---
    'wokwi-ir-obstacle-sensor': {
        update: (comp, el, simulator) => {
            // 1. Power LED Logic
            const vcc = simulator.getPinVoltage(comp.id, 'VCC');
            if (el) {
                // LED on if powered (> 2.5V)
                el.ledPower = vcc > 2.5;
            }
        },
        onEvent: (comp, el, simulator, name, detail) => {
            // 2. Detection Logic
            // Inputs: 
            // - 'input' event (Slider): detail.value
            // - 'mousedown' (Click): Simulate Object Right in Front (Distance = 0)
            // - 'mouseup' (Release): Simulate Object Gone (Distance = Max)

            let objectDistance = 1.0; // Default: Far away

            if (name === 'input' && detail?.value !== undefined) {
                // Slider usually sends 0-1000. Normalize to 0-1 if large.
                objectDistance = detail.value > 1 ? detail.value / 1000 : detail.value;
            } else if (name === 'mousedown' || name === 'pointerdown') {
                objectDistance = 0.0; // Collision!
            } else if (name === 'mouseup' || name === 'pointerup') {
                objectDistance = 1.0; // Clear
            } else {
                return; // Ignore other events
            }

            // Potentiometer on the module sets the Detection Range (Threshold).
            // element.threshold is typically 0.0 to 1.0
            const detectionRange = el.threshold ?? 0.5;

            // Logic: If Object is Closer (distance < range), then Detected.
            const isDetected = objectDistance < detectionRange;

            // 3. Output Logic
            // OUT Pin is Active LOW (LOW when detected/Close, HIGH otherwise/Clear)
            simulator.setInput(comp.id, 'OUT', !isDetected);

            // 4. Obstacle LED Logic
            if (el) el.ledSignal = isDetected;
        }
    },

    // --- Potentiometer ---
    'potentiometer': {
        update: () => { },
        onEvent: (comp, el, simulator, name, detail) => {
            if (name === 'input' && detail?.value !== undefined) {
                const value = detail.value;
                const max = el?.max || 1023;
                const voltage = (value / max) * 5.0;
                simulator.setAnalogInput(comp.id, 'SIG', voltage);
            }
        }
    },
    'wokwi-potentiometer': { update: (c, e, s) => { }, onEvent: (c, e, s, n, d) => COMPONENT_MAPPINGS['potentiometer'].onEvent!(c, e, s, n, d) },

    // --- Touch Sensor (TTP223) ---
    'wokwi-ttp223': {
        update: () => { },
        onEvent: (comp, el, simulator, name, detail) => {
            if (name === 'mousedown' || name === 'pointerdown') {
                simulator.setInput(comp.id, 'IO', true);
                if (el) el.touched = true;
            } else if (name === 'mouseup' || name === 'pointerup') {
                simulator.setInput(comp.id, 'IO', false);
                if (el) el.touched = false;
            }
        }
    },

    // --- 74HC165 Shift Register ---
    // 8-bit Parallel-In/Serial-Out Shift Register
    'wokwi-74hc165': {
        update: () => { },
        reset: () => { }
    },

    // --- 74HC555 CMOS Timer ---
    // CMOS version of the 555 timer
    'wokwi-74hc555': {
        update: () => { },
        reset: () => { }
    },
};
