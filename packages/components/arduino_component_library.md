# Complete Arduino/ESP32 Component Library
## 120+ Components with Full Technical Specifications

**Version**: 1.0 | **Last Updated**: January 2026 | **Purpose**: ZiroEDA Virtual Prototyping Platform

---

## TABLE OF CONTENTS
1. [Microcontroller Boards](#microcontroller-boards) (8 components)
2. [Temperature & Humidity Sensors](#temperature--humidity-sensors) (8 components)
3. [Distance & Proximity Sensors](#distance--proximity-sensors) (5 components)
4. [Motion & Accelerometer Sensors](#motion--accelerometer-sensors) (4 components)
5. [Light & Color Sensors](#light--color-sensors) (4 components)
6. [Environmental Sensors](#environmental-sensors) (5 components)
7. [Audio Sensors](#audio-sensors) (2 components)
8. [Specialized Sensors](#specialized-sensors) (8 components)
9. [Displays](#displays) (14 components)
10. [Motors & Actuators](#motors--actuators) (8 components)
11. [Power & Protection](#power--protection) (12 components)
12. [Wireless Modules](#wireless-modules) (8 components)
13. [Memory & Storage](#memory--storage) (5 components)
14. [Real-Time Clock](#real-time-clock) (3 components)
15. [Communication ICs](#communication-ics) (10 components)
16. [Input Devices](#input-devices) (10 components)
17. [Output Devices](#output-devices) (8 components)
18. [Passive Components](#passive-components) (15 components)

---

# MICROCONTROLLER BOARDS

## 1. Arduino Uno R3 (ATmega328P)

**Pin Count**: 14 Digital + 6 Analog + Power/GND  
**Operating Voltage**: 5V  
**Input Voltage (Recommended)**: 7-12V  
**Input Voltage (Limits)**: 5-20V  
**Clock Speed**: 16 MHz  
**Flash Memory**: 32 KB (0.5 KB bootloader)  
**SRAM**: 2 KB  
**EEPROM**: 1 KB  

**Digital Pins**: 0-13
- **PWM Pins**: 3, 5, 6, 9, 10, 11 (8-bit, 0-255 resolution)
- **Serial**: TX (Pin 1), RX (Pin 0)
- **SPI**: MOSI (11), MISO (12), SCK (13), SS (10)
- **I2C**: SDA (A4), SCL (A5)
- **Interrupts**: Pin 2 (INT0), Pin 3 (INT1)

**Analog Pins**: A0-A5
- **ADC Resolution**: 10-bit (0-1023)
- **Voltage Range**: 0-5V
- **Reference Voltage**: Default = 5V, can set to 1.1V or external

**Power Pins**:
- **5V Output**: ~500 mA (USB), ~1A (barrel jack)
- **3.3V Output**: Not available

**Current Per I/O Pin**: 20 mA recommended, 40 mA max

**Simulation Notes**:
- Simulate digital I/O as logic states (HIGH=1, LOW=0)
- ADC: map input voltage 0-5V to 0-1023
- PWM: duty cycle = value/255
- Serial: UART at 9600/115200 baud (configurable)

---

## 2. Arduino Nano (ATmega328P)

**Form Factor**: Compact (43.18 × 17.78 mm), breadboard-friendly  
**Pin Count**: 14 Digital + 8 Analog + Power/GND  
**Operating Voltage**: 5V  
**Input Voltage**: 7-12V  
**Clock Speed**: 16 MHz  
**Flash Memory**: 32 KB  
**SRAM**: 2 KB  
**EEPROM**: 1 KB  

**Pinout Differences from Uno**:
- Same MCU (ATmega328P), same specs
- Analog pins extended: A0-A7 (8 analog inputs vs Uno's 6)
- Compact board layout; same I2C, SPI, UART locations

**Programming Interface**: Mini-USB (vs full-size USB on Uno)

**Simulation Notes**: Identical simulation behavior to Arduino Uno; same I/O mapping, timing, protocols.

---

## 3. Arduino Mega 2560 R3 (ATmega2560)

**Pin Count**: 54 Digital + 16 Analog + Power/GND  
**Operating Voltage**: 5V  
**Input Voltage (Recommended)**: 7-12V  
**Input Voltage (Limits)**: 6-20V  
**Clock Speed**: 16 MHz  
**Flash Memory**: 256 KB (8 KB bootloader)  
**SRAM**: 8 KB  
**EEPROM**: 4 KB  

**Digital Pins**: 0-53
- **PWM Pins**: 2-13, 44-46 (14 PWM pins total)
- **Serial Ports**: UART0 (pins 0-1), UART1 (18-19), UART2 (16-17), UART3 (14-15)
- **SPI**: MOSI (51), MISO (50), SCK (52), SS (53)
- **I2C**: SDA (20), SCL (21)

**Analog Pins**: A0-A15 (16 inputs)
- **ADC Resolution**: 10-bit (0-1023)
- **Voltage Range**: 0-5V

**Power Pins**:
- **5V Output**: ~1A
- **3.3V Output**: Not available

**Current Per I/O Pin**: 20 mA recommended, 40 mA max

**Simulation Notes**: Same as Uno but with 4 UARTs (multiplex based on pin configuration), 14 PWM channels, and more I/O.

---

## 4. Arduino Pro Mini (ATmega328P)

**Form Factor**: Ultra-compact (33.0 × 17.78 mm)  
**Operating Voltage**: 5V or 3.3V versions  
**Pin Count**: 14 Digital + 6 Analog + Power/GND  
**Clock Speed**: 16 MHz (5V) or 8 MHz (3.3V)  
**Flash Memory**: 32 KB  
**SRAM**: 2 KB  
**No Built-in USB**: Requires external USB-to-Serial adapter  

**Similar pinout to Uno/Nano**; main difference is form factor and voltage options.

---

## 5. ESP32 DevKit V1 (ESP32-WROOM-32)

**Pin Count**: 30 pins (25 usable GPIO)  
**Operating Voltage**: 3.3V  
**Clock Speed**: 240 MHz (dual-core)  
**Flash Memory**: 4 MB  
**RAM (SRAM)**: 520 KB  
**Storage**: Up to 16 MB external SPI Flash  

**GPIO Pins**: 0-39 (25 usable)
- **Digital I/O**: All GPIO pins (input/output, pull-up/pull-down capable)
- **PWM**: 16 channels (any GPIO, configurable frequency)
- **Analog Input (ADC)**: 12 channels, 12-bit resolution (0-4095)
- **Analog Output (DAC)**: 2 channels (GPIO25, GPIO26)

**Communication Protocols**:
- **UART**: 3 hardware UARTS (UART0: TX=1, RX=3; UART1: configurable; UART2: configurable)
- **SPI**: 3 SPI interfaces (SPI, HSPI, VSPI) with flexible pin assignment
- **I2C**: 2 I2C buses (SDA, SCL) with flexible GPIO mapping (default: SDA=21, SCL=22)

**Power Pins**:
- **VIN**: 5V (regulated to 3.3V internally)
- **3V3**: 3.3V output (~600 mA)
- **GND**: Ground reference

**Strapping Pins** (boot mode control, should not be floating):
- GPIO0, GPIO2, GPIO5, GPIO12, GPIO15

**Special GPIO**:
- **GPIO1**: UART0 TX (debug/serial)
- **GPIO3**: UART0 RX (debug/serial)
- **GPIO6-11**: Internal flash (do not use)
- **GPIO25-26**: Built-in DAC

**Simulation Notes**:
- All GPIO configurable as digital I/O, ADC, DAC, PWM, or communication pins
- ADC: 12-bit resolution (0-4095) for 0-3.3V input
- PWM: Frequency configurable from 1 Hz to 80 MHz
- UART: Configurable baud rate (common: 115200)
- Boot mode: GPIO0 = GND (flash mode), GPIO0 = 3V3 (run mode)

---

## 6. ESP32-S3 (ESP32-S3 DevKit)

**Pin Count**: 44 pins (up to 45 GPIO)  
**Operating Voltage**: 3.3V  
**Clock Speed**: 240 MHz (dual-core)  
**Flash Memory**: 8 MB  
**RAM (SRAM)**: 512 KB  
**Key Differences from ESP32**:
- **USB Native Support**: Built-in USB 2.0 (no serial adapter needed)
- **PSRAM**: 8 MB external RAM (optional)
- **Camera Interface**: CSI interface for camera modules
- **LCD Support**: Dedicated LCD/display interface
- **More GPIO**: 45 total GPIO pins

**Similar pinout and capabilities to ESP32, but with additional features.**

---

## 7. Raspberry Pi Pico (RP2040)

**Pin Count**: 40 pins (28 GPIO + power/ground)  
**Operating Voltage**: 3.3V  
**Clock Speed**: 125-133 MHz  
**RAM (SRAM)**: 264 KB  
**Flash Memory**: 2 MB  
**Microcontroller**: Dual-core ARM Cortex-M0+  

**GPIO Pins**: GP0-GP28 (28 usable)
- **Digital I/O**: All GPIO
- **PWM**: 16 channels available
- **ADC**: 4 channels (12-bit, 0-4095), + internal temperature sensor
- **SPI**: 2 SPI blocks (flexible pin assignment)
- **I2C**: 2 I2C blocks (flexible pin assignment)
- **UART**: 2 UART blocks (flexible pin assignment)

**Power Pins**:
- **VBUS**: 5V input (from USB or external)
- **VSYS**: 3.3V (internal regulation)
- **GND**: Ground

**Simulation Notes**: Similar to ESP32 in functionality; primary difference is single operating voltage (3.3V), Cortex-M0+ architecture, and flexible peripheral mapping.

---

## 8. NodeMCU (ESP8266-12E)

**Pin Count**: 16 GPIO (10 usable for general purpose)  
**Operating Voltage**: 3.3V  
**Clock Speed**: 80-160 MHz  
**Flash Memory**: 4 MB  
**RAM (SRAM)**: 160 KB  
**Key Feature**: Built-in WiFi (single-band 2.4 GHz, 802.11 b/g/n)  

**GPIO Pins**: D0-D8 (mapped to ESP8266 GPIO 16, 5, 4, 0, 2, 14, 12, 13, 15)
- **Analog Input (ADC)**: Single ADC on A0 (10-bit, 0-1023)
- **PWM**: Supported on all GPIO
- **SPI**: HSPI (pins D5-D8)
- **I2C**: Software I2C on any GPIO
- **UART**: UART0 on D4/D9

**WiFi**:
- **SSID/Password**: Configurable
- **Modes**: Station (STA), Access Point (AP), or both

**Simulation Notes**: Limited I/O compared to ESP32; WiFi simulation typically mocked (simulated network connectivity). ADC is single-channel (limited analog inputs).

---

# TEMPERATURE & HUMIDITY SENSORS

## 9. DHT11 (Digital Temperature & Humidity)

**Type**: Digital sensor, 1-Wire protocol  
**Pin Count**: 4 (VCC, DATA, NC, GND)  
**Operating Voltage**: 3.3-5.5V (typically 5V)  
**Current Draw**: ~0.5 mA during measurement  
**Output Type**: Digital (1-Wire)  

**Specifications**:
- **Temperature Range**: 0-50°C (accuracy ±2°C)
- **Humidity Range**: 20-80% (accuracy ±5%)
- **Resolution**: 8-bit for both temp and humidity
- **Measurement Interval**: Minimum 2 seconds (can read at 1 Hz max)
- **Data Format**: 40-bit (8 bits temp, 8 bits humidity, 8 bits each decimal, 8-bit checksum)

**Communication Protocol**:
1. MCU sends START pulse (pull DATA low for 18+ ms)
2. DHT11 responds with 80 µs low + 80 µs high
3. Data transmission: 40 bits, each bit is 50 µs low + variable high (26 µs = 0, 70 µs = 1)
4. Total read time: ~4 ms

**Pinout**:
```
Pin 1 (VCC) -------- 5V
Pin 2 (DATA) ------- GPIO (with 10kΩ pull-up)
Pin 3 (NC) --------- Not connected
Pin 4 (GND) -------- GND
```

**Simulation Model**:
```json
{
  "component_id": "DHT11",
  "type": "digital_sensor",
  "protocol": "1-Wire",
  "behavior": {
    "reading_interval_ms": 2000,
    "data_format": "40_bits",
    "start_condition": "18ms_low_pulse",
    "response": "80us_low_then_80us_high",
    "bit_encoding": {
      "0": "26us_high",
      "1": "70us_high"
    },
    "checksum": true,
    "test_patterns": [
      {"temp": 25, "humidity": 60},
      {"temp": 10, "humidity": 30},
      {"temp": 45, "humidity": 80}
    ]
  }
}
```

**Arduino Code Pattern**:
```cpp
#include <DHT.h>
DHT dht(PIN, DHT11);
void setup() { dht.begin(); }
void loop() {
  float temp = dht.readTemperature();
  float humidity = dht.readHumidity();
  delay(2000);
}
```

**Simulation Notes**: Simulate by setting fixed temperature/humidity values or use random variation. Enforce 2-second minimum read interval.

---

## 10. DHT22 (AM2302) - Digital Temperature & Humidity

**Type**: Digital sensor, 1-Wire protocol (improved DHT11)  
**Pin Count**: 4 (VCC, DATA, NC, GND)  
**Operating Voltage**: 3.3-6V (typically 5V)  
**Current Draw**: ~1.5 mA during measurement  
**Output Type**: Digital (1-Wire)  

**Specifications**:
- **Temperature Range**: -40 to +125°C (accuracy ±0.5°C)
- **Humidity Range**: 0-100% RH (accuracy ±2%)
- **Resolution**: 16-bit for both temp and humidity (0.1 degree precision)
- **Measurement Interval**: Minimum 2 seconds
- **Data Format**: 40-bit (16 bits temp, 16 bits humidity, 8-bit checksum)

**Communication**: Same as DHT11 (1-Wire protocol), but with different timing and 16-bit resolution.

**Key Differences from DHT11**:
- Higher accuracy (±0.5°C vs ±2°C)
- Wider temperature range (-40 to +125°C)
- Better humidity range (0-100% vs 20-80%)
- Higher resolution (16-bit vs 8-bit)
- Slower response (slower measurement cycle, but more accurate)

**Simulation Model**: Same structure as DHT11, but with higher resolution (0.1 increments instead of 1°).

---

## 11. DS18B20 - 1-Wire Digital Thermometer

**Type**: Digital temperature sensor, 1-Wire protocol  
**Pin Count**: 3 (VCC, DATA, GND) or TO-92 package  
**Operating Voltage**: 3.3-5.5V  
**Current Draw**: <1 mA (parasite power mode available)  
**Output Type**: Digital (1-Wire)  

**Specifications**:
- **Temperature Range**: -55 to +125°C (accuracy ±0.5°C)
- **Resolution**: Configurable 9, 10, 11, or 12-bit (0.5°C, 0.25°C, 0.125°C, 0.0625°C)
- **Measurement Time**: 94-750 ms (depends on resolution)
- **Address**: 64-bit (allows multiple sensors on one wire)
- **Data Format**: 9-16 bits (2 bytes temperature, upper/lower thresholds, config register, etc.)

**1-Wire Protocol**:
- Single wire for data + ground + optional VCC
- Pull-up resistor (4.7kΩ typical) required
- Master (MCU) pulls line low to initiate communication
- Parasite power: Can operate from data line (no VCC needed)

**Pinout**:
```
GND  --------- Ground
DATA --------- GPIO (with 4.7kΩ pull-up to VCC)
VCC  --------- +5V (optional, can use parasite power)
```

**Simulation Model**:
```json
{
  "component_id": "DS18B20",
  "type": "digital_sensor",
  "protocol": "1-Wire",
  "behavior": {
    "temperature_range": [-55, 125],
    "resolution_bits": [9, 10, 11, 12],
    "resolution_values": [0.5, 0.25, 0.125, 0.0625],
    "measurement_time_ms": [94, 188, 375, 750],
    "parasite_power": true,
    "multi_drop": true,
    "address_bits": 64,
    "checksum": true
  }
}
```

**Arduino Code Pattern**:
```cpp
#include <OneWire.h>
#include <DallasTemperature.h>
OneWire oneWire(PIN);
DallasTemperature sensors(&oneWire);
void setup() { sensors.begin(); }
void loop() {
  sensors.requestTemperatures();
  float temp = sensors.getTempCByIndex(0);
  delay(1000);
}
```

**Simulation Notes**: Simulate single/multiple sensors on one bus. Enforce measurement delays based on resolution. Model address space for multi-drop scenarios.

---

## 12. BME280 - Barometric Pressure, Temperature, Humidity

**Type**: Combined environmental sensor, I2C/SPI  
**Pin Count**: 5 (VCC, GND, SDA, SCL, optional CSB for SPI select)  
**Operating Voltage**: 1.71-3.6V (typically 3.3V)  
**Current Draw**: ~3.6 mA  
**Output Type**: Digital (I2C or SPI)  

**I2C Configuration**:
- **Address**: 0x76 or 0x77 (selectable via SDO pin)
- **Clock Speed**: Up to 3.4 MHz
- **SDA/SCL**: Pins A4/A5 (Arduino Uno), GPIO21/22 (ESP32)

**SPI Configuration**:
- **CS**: Chip Select (any GPIO)
- **CLK**: Clock (SPI clock pin)
- **MOSI**: Data in
- **MISO**: Data out

**Specifications**:
- **Temperature**: -40 to +85°C (accuracy ±0.5°C)
- **Pressure**: 300-1100 hPa (altitude from sea level to 9000m)
- **Humidity**: 0-100% RH (accuracy ±3%)
- **Resolution**: 20-bit pressure, 20-bit temperature, 16-bit humidity
- **Measurement Time**: ~40 ms

**Data Registers**:
- Temperature output: 20-bit signed
- Pressure output: 20-bit unsigned
- Humidity output: 16-bit unsigned
- Calibration registers for each sensor

**Simulation Model**:
```json
{
  "component_id": "BME280",
  "type": "digital_sensor",
  "protocol": ["I2C", "SPI"],
  "pins": {
    "I2C": ["VCC", "GND", "SDA", "SCL"],
    "SPI": ["VCC", "GND", "CS", "CLK", "MOSI", "MISO"]
  },
  "behavior": {
    "address_i2c": ["0x76", "0x77"],
    "temperature_range": [-40, 85],
    "pressure_range": [300, 1100],
    "humidity_range": [0, 100],
    "measurement_time_ms": 40,
    "resolution": {
      "temperature": 20,
      "pressure": 20,
      "humidity": 16
    }
  }
}
```

**Arduino Code Pattern**:
```cpp
#include <Adafruit_BME280.h>
Adafruit_BME280 bme;
void setup() { bme.begin(0x76); }
void loop() {
  float temp = bme.readTemperature();
  float pressure = bme.readPressure();
  float humidity = bme.readHumidity();
  delay(1000);
}
```

**Simulation Notes**: Simulate I2C register read/write. Model temperature/pressure/humidity interdependencies (altitude calculations).

---

## 13. LM35 - Analog Temperature Sensor

**Type**: Analog temperature sensor  
**Pin Count**: 3 (VCC, OUT, GND)  
**Operating Voltage**: 4-30V (typical 5V)  
**Current Draw**: 0.5-1.5 mA  
**Output Type**: Analog (voltage proportional to temperature)  

**Specifications**:
- **Temperature Range**: -55 to +150°C
- **Output Voltage**: 10 mV/°C (linear)
- **Accuracy**: ±0.4°C at room temperature
- **Output Impedance**: 0.1 Ω
- **Response Time**: <100 ms

**Voltage Calculation**:
- Temperature (°C) = Voltage (V) × 100
- At 25°C: 0.25V output
- At 0°C: 0V output
- At 100°C: 1.0V output

**Pinout**:
```
Pin 1 (GND) --------- Ground
Pin 2 (OUT) --------- Analog input (A0-A5 on Arduino)
Pin 3 (VCC) --------- +5V
```

**Simulation Model**:
```json
{
  "component_id": "LM35",
  "type": "analog_sensor",
  "protocol": "Analog Voltage Output",
  "behavior": {
    "temperature_range": [-55, 150],
    "output_mv_per_degree": 10,
    "accuracy_celsius": 0.4,
    "output_formula": "voltage = temperature_celsius * 10 / 1000"
  }
}
```

**Arduino Code Pattern**:
```cpp
int sensorPin = A0;
void setup() { Serial.begin(9600); }
void loop() {
  int rawValue = analogRead(sensorPin);
  float voltage = rawValue * (5.0 / 1023.0);
  float temperatureC = voltage * 100;
  Serial.println(temperatureC);
  delay(1000);
}
```

**Simulation Notes**: Simple linear mapping from voltage (0-5V) to temperature (-55 to +150°C). Simulate via ADC input.

---

## 14. TMP36 - Analog Temperature Sensor (Improved)

**Type**: Analog temperature sensor (improved LM35)  
**Pin Count**: 3 (VCC, OUT, GND)  
**Operating Voltage**: 2.7-5.5V (typical 5V, 3.3V compatible)  
**Current Draw**: 0.05 mA (very low power)  
**Output Type**: Analog (voltage proportional to temperature)  

**Specifications**:
- **Temperature Range**: -40 to +125°C
- **Output Voltage**: 10 mV/°C (offset = 0.5V at 0°C)
- **Accuracy**: ±2°C
- **Output Impedance**: 0.1 Ω
- **Linearity**: ±0.5°C

**Voltage Calculation**:
- Temperature (°C) = (Voltage (V) - 0.5) × 100
- At 25°C: 0.75V output
- At 0°C: 0.5V output
- At 100°C: 1.5V output

**Key Differences from LM35**:
- Offset voltage (0.5V at 0°C) allows negative temperature measurement
- Lower power consumption
- Works on 3.3V (LM35 requires 4-30V)
- Better for battery-powered applications

**Simulation Model**: Same as LM35, but with offset compensation.

---

# DISTANCE & PROXIMITY SENSORS

## 15. HC-SR04 - Ultrasonic Distance Sensor

**Type**: Ultrasonic distance measurement  
**Pin Count**: 4 (VCC, TRIG, ECHO, GND)  
**Operating Voltage**: 5V (±5%)  
**Current Draw**: 15 mA average  
**Output Type**: Digital (pulse width encoded)  

**Specifications**:
- **Measurement Range**: 2 cm to 4 m (40 kHz ultrasonic frequency)
- **Accuracy**: ±3 mm
- **Beam Angle**: ~15°
- **Measurement Time**: ~60 ms per cycle
- **Resolution**: ~0.3 cm

**Communication Protocol**:
1. MCU sends 10 µs pulse to TRIG pin
2. HC-SR04 sends 40 kHz ultrasonic burst
3. Sound reflects from object, HC-SR04 captures echo
4. ECHO pin goes HIGH when sound is sent, LOW when echo is received
5. **Pulse Duration = Distance × 2 / Speed of Sound (343 m/s at 20°C)**
6. Distance (cm) = Pulse Duration (µs) / 58

**Distance Calculation**:
- Distance (cm) = (Echo Time in microseconds) / 58
- Distance (inches) = (Echo Time in microseconds) / 148

**Pinout**:
```
VCC  --------- +5V
TRIG --------- GPIO (digital output, trigger pulse)
ECHO --------- GPIO (digital input, measure pulse width)
GND  --------- Ground
```

**Simulation Model**:
```json
{
  "component_id": "HC-SR04",
  "type": "digital_sensor",
  "protocol": "Pulse-Width Encoding",
  "pins": ["VCC", "TRIG", "ECHO", "GND"],
  "behavior": {
    "frequency_khz": 40,
    "measurement_range": [2, 400],
    "accuracy_mm": 3,
    "beam_angle_degrees": 15,
    "trigger_pulse_us": 10,
    "echo_to_distance": "distance_cm = echo_time_us / 58",
    "measurement_cycle_ms": 60
  }
}
```

**Arduino Code Pattern**:
```cpp
const int trigPin = 9, echoPin = 10;
void setup() { pinMode(trigPin, OUTPUT); pinMode(echoPin, INPUT); }
void loop() {
  digitalWrite(trigPin, LOW); delayMicroseconds(2);
  digitalWrite(trigPin, HIGH); delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long duration = pulseIn(echoPin, HIGH);
  long distance = duration / 58;
  delay(100);
}
```

**Simulation Notes**: Simulate by accepting a "distance" value and calculating pulse width. Model echo delay based on distance.

---

## 16. VCNL4000 - Proximity and Ambient Light Sensor

**Type**: Infrared proximity + ambient light  
**Pin Count**: 4 (VCC, GND, SDA, SCL)  
**Operating Voltage**: 2.5-3.6V (typical 3.3V)  
**Current Draw**: ~10 mA  
**Output Type**: Digital (I2C)  

**Specifications**:
- **Proximity Range**: 0-20 cm (infrared LED + sensor)
- **Ambient Light Range**: 0-16,000 lux
- **I2C Address**: 0x13 (fixed)
- **I2C Clock**: Up to 400 kHz
- **Resolution**: 16-bit for both proximity and light

**I2C Registers**:
- **Command Register (0x80)**: Control sensor operation
- **Proximity Result (0x87)**: 16-bit proximity data
- **Ambient Light Result (0x85)**: 16-bit light data

**Simulation Model**:
```json
{
  "component_id": "VCNL4000",
  "type": "digital_sensor",
  "protocol": "I2C",
  "pins": ["VCC", "GND", "SDA", "SCL"],
  "behavior": {
    "address_i2c": "0x13",
    "proximity_range_cm": [0, 20],
    "light_range_lux": [0, 16000],
    "resolution": 16,
    "measurement_time_ms": 10
  }
}
```

**Arduino Code Pattern**:
```cpp
#include <Adafruit_VCNL4000.h>
Adafruit_VCNL4000 vcnl;
void setup() { vcnl.begin(); }
void loop() {
  Serial.print("Proximity: "); Serial.println(vcnl.readProximity());
  Serial.print("Ambient: "); Serial.println(vcnl.readAmbient());
  delay(100);
}
```

---

## 17. TRIG8 / ZYRF223 - PIR Passive Infrared Motion Sensor

**Type**: Passive Infrared (PIR) motion detector  
**Pin Count**: 3 (VCC, OUT, GND)  
**Operating Voltage**: 4.5-20V (typical 5V)  
**Current Draw**: <0.3 mA  
**Output Type**: Digital (HIGH when motion detected, LOW when idle)  

**Specifications**:
- **Detection Range**: 5-7 m (at 25°C)
- **Detection Angle**: ~110°
- **Sensitivity Adjustment**: Potentiometer
- **Output Logic**: HIGH (typically 3.3-5V) when motion detected
- **Delay/Hold Time**: Adjustable (typically 2-70 seconds)
- **Retriggering**: Adjustable (repeating or single trigger)
- **Warm-up Time**: 60 seconds after power-on

**Pinout**:
```
VCC --------- +5V
OUT --------- GPIO (digital input)
GND --------- Ground
```

**Sensitivity Adjustment**:
- **Range Control**: Potentiometer R1 (adjusts detection range 5-7m)
- **Delay Control**: Potentiometer R2 (adjusts hold time 2-70 seconds)

**Simulation Model**:
```json
{
  "component_id": "HC-SR501",
  "type": "digital_sensor",
  "protocol": "Digital Output",
  "behavior": {
    "detection_range_m": [5, 7],
    "detection_angle_degrees": 110,
    "output_logic": "HIGH_on_motion",
    "warm_up_time_seconds": 60,
    "hold_time_seconds": [2, 70],
    "sensitivity_adjustable": true
  }
}
```

**Arduino Code Pattern**:
```cpp
const int pirPin = 7;
void setup() { pinMode(pirPin, INPUT); Serial.begin(9600); }
void loop() {
  if (digitalRead(pirPin) == HIGH) {
    Serial.println("Motion detected!");
  } else {
    Serial.println("No motion");
  }
  delay(100);
}
```

**Simulation Notes**: Simple binary output (motion detected or not). Model warm-up delay and configurable hold time.

---

## 18. GY-US42 / SRF10 - Ultrasonic Range Finder (I2C Version)

**Type**: Ultrasonic distance (I2C version of HC-SR04)  
**Pin Count**: 4 (VCC, GND, SDA, SCL)  
**Operating Voltage**: 3.3-5V  
**Current Draw**: 15 mA  
**Output Type**: Digital (I2C)  

**Specifications**:
- **Measurement Range**: 3 cm to 4 m
- **Accuracy**: ±1%
- **I2C Address**: 0x70 (configurable)
- **Measurement Time**: ~65 ms
- **Resolution**: 1 cm

**I2C Registers**:
- **Register 0**: Command (0x51 for ranging)
- **Register 2-3**: Measurement result (upper/lower bytes)

**Advantages over HC-SR04**:
- I2C interface (fewer pins)
- No manual echo measurement needed
- Multiple sensors on same bus
- Better accuracy

**Simulation Model**: Similar to HC-SR04 but via I2C register interface.

---

# MOTION & ACCELEROMETER SENSORS

## 19. MPU6050 - 6-Axis IMU (Accelerometer + Gyroscope)

**Type**: Inertial Measurement Unit  
**Pin Count**: 8 (VCC, GND, SDA, SCL, INT, AD0, and 2 NC)  
**Operating Voltage**: 2.4-3.6V (typical 3.3V)  
**Current Draw**: 3.9 mA (operating)  
**Output Type**: Digital (I2C)  

**Specifications**:
- **Accelerometer Ranges**: ±2g, ±4g, ±8g, ±16g (selectable)
- **Gyroscope Ranges**: ±250°/s, ±500°/s, ±1000°/s, ±2000°/s (selectable)
- **Resolution**: 16-bit ADC
- **I2C Address**: 0x68 or 0x69 (selectable via AD0 pin)
- **Sampling Rate**: Up to 8 kHz
- **Output Data Rate**: Configurable via DLPF
- **Operating Temperature**: -40 to +85°C

**I2C Configuration**:
- **SDA**: Pin A4 (Arduino Uno), GPIO21 (ESP32)
- **SCL**: Pin A5 (Arduino Uno), GPIO22 (ESP32)
- **Address**: 0x68 (AD0=GND) or 0x69 (AD0=VCC)

**Registers**:
- **Accel Data**: 0x3B-0x40 (X, Y, Z acceleration, 16-bit signed)
- **Gyro Data**: 0x43-0x48 (X, Y, Z angular velocity, 16-bit signed)
- **Temperature**: 0x41 (temperature, 16-bit signed)

**Data Format**:
```
Acceleration (g) = Raw ADC Value / 16384 (for ±2g range)
Angular Velocity (°/s) = Raw ADC Value / 131 (for ±250°/s range)
Temperature (°C) = (Raw ADC Value / 340) + 36.53
```

**Simulation Model**:
```json
{
  "component_id": "MPU6050",
  "type": "digital_sensor",
  "protocol": "I2C",
  "pins": ["VCC", "GND", "SDA", "SCL", "INT", "AD0"],
  "behavior": {
    "address_i2c": ["0x68", "0x69"],
    "accelerometer_ranges": [2, 4, 8, 16],
    "gyroscope_ranges": [250, 500, 1000, 2000],
    "resolution_bits": 16,
    "sampling_rate_hz": 8000,
    "has_interrupt": true,
    "has_temperature": true
  }
}
```

**Arduino Code Pattern**:
```cpp
#include <MPU6050.h>
MPU6050 mpu;
void setup() { mpu.initialize(); }
void loop() {
  int16_t ax, ay, az, gx, gy, gz;
  mpu.getMotion6(&ax, &ay, &az, &gx, &gy, &gz);
  float accel_x = ax / 16384.0;
  float gyro_x = gx / 131.0;
  delay(10);
}
```

**Simulation Notes**: Simulate acceleration and angular velocity as independent values. Model temperature sensor. Enforce I2C communication protocol.

---

## 20. ADXL345 - 3-Axis Accelerometer (SPI/I2C)

**Type**: 3-axis accelerometer  
**Pin Count**: 10 (VCC, GND, SDA, SCL, INT1, INT2, CS, x/y/z optional)  
**Operating Voltage**: 2.0-3.6V (typical 3.3V)  
**Current Draw**: 140 µA  
**Output Type**: Digital (I2C or SPI)  

**Specifications**:
- **Measurement Ranges**: ±2g, ±4g, ±8g, ±16g (selectable)
- **Resolution**: 10-bit to 13-bit (depending on range)
- **I2C Address**: 0x53 or 0x1D (selectable)
- **I2C Clock**: Up to 400 kHz
- **SPI Clock**: Up to 5 MHz
- **Output Data Rate**: 6.25 Hz to 3200 Hz

**Registers**:
- **Data Format**: 0x31 (range selection)
- **Accel Data X/Y/Z**: 0x32-0x37 (16-bit signed)
- **Tap Detection**: 0x1D-0x26
- **Motion Detection**: Built-in activity/inactivity detection

**I2C Configuration**:
```cpp
#define ADXL345_ADDR_LOW  0x53   // Pin 12 (CS) tied to GND
#define ADXL345_ADDR_HIGH 0x1D   // Pin 12 (CS) tied to VCC
```

**Simulation Model**: Similar to MPU6050; main difference is SPI support and simpler interface (no gyroscope).

---

## 21. LSM9DS1 - 9-Axis IMU (Accel + Gyro + Compass)

**Type**: 9-axis Inertial Measurement Unit  
**Pin Count**: 14 (I2C version)  
**Operating Voltage**: 1.9-3.6V (typical 3.3V)  
**Current Draw**: 6.1 mA  
**Output Type**: Digital (I2C)  

**Specifications**:
- **Accelerometer**: ±2g to ±16g (4 ranges)
- **Gyroscope**: ±245°/s to ±2000°/s (4 ranges)
- **Magnetometer**: ±4 to ±16 Gauss (4 ranges)
- **I2C Addresses**: 0x6B (accelerometer/gyroscope), 0x1E (magnetometer)
- **Resolution**: 16-bit for all sensors
- **Operating Temperature**: -30 to +85°C

**Simulation Model**: Similar to MPU6050, but with additional magnetometer data.

---

# LIGHT & COLOR SENSORS

## 22. LDR (Photoresistor) - Light Dependent Resistor

**Type**: Analog passive light sensor  
**Pin Count**: 2 (two terminals, resistance varies with light)  
**Operating Voltage**: Any voltage up to 180V (typical usage: 5V)  
**Current Draw**: Depends on voltage and resistance  
**Output Type**: Analog (variable resistance)  

**Specifications**:
- **Resistance Range**: 1 MΩ (dark) to 10 kΩ (bright light)
- **Dark Resistance**: ~1 MΩ
- **Light Resistance**: ~10 kΩ (at 10 lux)
- **Response Time**: ~10-20 ms
- **Peak Spectral Response**: 540 nm (green light)

**Typical Circuit**:
```
   +5V
    |
   [R] (10kΩ resistor)
    |
   [LDR]
    |--------+---------> Analog Input (A0)
   GND
```

**Voltage Divider Calculation**:
- V_out = V_in × R_ldr / (R_fixed + R_ldr)
- As light increases, R_ldr decreases, V_out decreases

**Simulation Model**:
```json
{
  "component_id": "LDR",
  "type": "analog_sensor",
  "protocol": "Analog Voltage Divider",
  "behavior": {
    "dark_resistance_ohm": 1000000,
    "bright_resistance_ohm": 10000,
    "response_time_ms": 20,
    "peak_wavelength_nm": 540,
    "light_to_resistance": "exponential_curve"
  }
}
```

**Arduino Code Pattern**:
```cpp
const int ldrPin = A0;
void setup() { Serial.begin(9600); }
void loop() {
  int lightLevel = analogRead(ldrPin);
  float voltage = lightLevel * (5.0 / 1023.0);
  Serial.println(lightLevel);
  delay(100);
}
```

**Simulation Notes**: Model as variable resistor with exponential resistance-vs-illuminance curve.

---

## 23. BH1750 - Ambient Light Sensor (I2C)

**Type**: Digital ambient light sensor  
**Pin Count**: 4 (VCC, GND, SDA, SCL)  
**Operating Voltage**: 2.4-3.6V (typical 3.3V)  
**Current Draw**: 0.15 mA typical  
**Output Type**: Digital (I2C)  

**Specifications**:
- **Measurement Range**: 1-65,535 lux
- **Accuracy**: ±20% at 50k lux
- **Resolution**: 1 lux per count
- **I2C Address**: 0x23 or 0x5C (selectable via ADDR pin)
- **Measurement Time**: 16-120 ms (mode dependent)
- **Operating Temperature**: -20 to +60°C

**I2C Commands**:
- **0x10**: Continuous high resolution measurement (120 ms)
- **0x11**: Continuous high resolution measurement 2 (120 ms, higher precision)
- **0x13**: Continuous low resolution measurement (16 ms)
- **0x20**: One-time high resolution measurement

**Lux Calculation**:
- Lux = Raw ADC Value / 1.2 (for high resolution mode)

**Simulation Model**:
```json
{
  "component_id": "BH1750",
  "type": "digital_sensor",
  "protocol": "I2C",
  "behavior": {
    "measurement_range_lux": [1, 65535],
    "accuracy_percent": 20,
    "resolution_lux": 1,
    "address_i2c": ["0x23", "0x5C"],
    "modes": {
      "continuous_high_res": 120,
      "continuous_high_res_2": 120,
      "continuous_low_res": 16,
      "one_time_high_res": 120
    }
  }
}
```

**Arduino Code Pattern**:
```cpp
#include <BH1750.h>
BH1750 lightMeter;
void setup() { lightMeter.begin(); }
void loop() {
  float lux = lightMeter.readLightLevel();
  Serial.println(lux);
  delay(1000);
}
```

---

## 24. TCS230 / TCS3200 - RGB Color Sensor

**Type**: Digital RGB color detector  
**Pin Count**: 8 (VCC, GND, S0, S1, S2, S3, OUT, OE)  
**Operating Voltage**: 2.7-5.5V (typical 5V)  
**Current Draw**: 5.5 mA  
**Output Type**: Digital (frequency output)  

**Specifications**:
- **Detection Range**: Full visible spectrum
- **Output**: Square wave frequency (RED, GREEN, BLUE, clear)
- **Frequency Range**: 10 Hz to 10 kHz
- **Sensitivity**: Adjustable via output scaling pins (S0, S1)
- **Operating Temperature**: -40 to +70°C

**Pin Functions**:
- **S0, S1**: Output frequency scaling
  - S0=L, S1=L: Power down (no output)
  - S0=H, S1=L: 2% scaling
  - S0=L, S1=H: 20% scaling
  - S0=H, S1=H: 100% scaling

- **S2, S3**: Color selection (which photodiode array to read)
  - S2=L, S3=L: Red photodiode
  - S2=H, S3=L: Blue photodiode
  - S2=L, S3=H: Clear (no filter)
  - S2=H, S3=H: Green photodiode

- **OUT**: Frequency output (pulse)
- **OE**: Output enable (active low)

**Detection Process**:
1. Set S2, S3 to select color (RED, GREEN, BLUE)
2. Measure frequency of OUT pin
3. Frequency proportional to color intensity
4. Repeat for all three colors

**Color Calculation**:
```cpp
int redFreq = getFrequency(S2_RED, S3_RED);
int greenFreq = getFrequency(S2_GREEN, S3_GREEN);
int blueFreq = getFrequency(S2_BLUE, S3_BLUE);

// Normalize (map to 0-255)
int redValue = map(redFreq, min, max, 0, 255);
int greenValue = map(greenFreq, min, max, 0, 255);
int blueValue = map(blueFreq, min, max, 0, 255);
```

**Simulation Model**:
```json
{
  "component_id": "TCS230",
  "type": "digital_sensor",
  "protocol": "Frequency Output",
  "pins": ["VCC", "GND", "S0", "S1", "S2", "S3", "OUT", "OE"],
  "behavior": {
    "frequency_range_hz": [10, 10000],
    "colors": ["RED", "GREEN", "BLUE", "CLEAR"],
    "scaling_modes": [0.02, 0.20, 1.0],
    "sensitivity_adjustable": true
  }
}
```

**Arduino Code Pattern**:
```cpp
int getFrequency(int s2, int s3) {
  digitalWrite(S2, s2);
  digitalWrite(S3, s3);
  frequency = pulseIn(OUT, HIGH);
  return 1000000 / (frequency * 2);
}

void setup() {
  pinMode(S0, OUTPUT); pinMode(S1, OUTPUT);
  pinMode(S2, OUTPUT); pinMode(S3, OUTPUT);
  pinMode(OUT, INPUT);
  digitalWrite(S0, HIGH); digitalWrite(S1, HIGH); // 100% scaling
}

void loop() {
  int red = getFrequency(LOW, LOW);
  int green = getFrequency(HIGH, HIGH);
  int blue = getFrequency(HIGH, LOW);
}
```

---

# ENVIRONMENTAL SENSORS

## 25. MQ-2 - Gas Sensor (Smoke/LPG/Alcohol/CO)

**Type**: Analog gas sensor  
**Pin Count**: 4 (VCC, GND, DOUT, AOUT)  
**Operating Voltage**: 5V  
**Current Draw**: ~160 mA  
**Output Type**: Digital (DOUT) + Analog (AOUT)  

**Specifications**:
- **Detection Range**: 300-10,000 ppm (different gases vary)
  - **LPG**: 300-10,000 ppm
  - **Methane**: 5,000-20,000 ppm
  - **Alcohol**: 100-2,000 ppm
  - **Smoke**: 100-3,000 ppm
  - **CO**: 20-2,000 ppm (approx)
- **Response Time**: <10 seconds
- **Recovery Time**: <30 seconds
- **Sensitivity Adjustment**: Potentiometer (adjustment screw)
- **Warm-up Time**: 5-15 minutes

**Pinout**:
```
VCC  --------- +5V
DOUT --------- GPIO (digital comparator output)
AOUT --------- Analog Input (A0-A5)
GND  --------- Ground
```

**Analog Output**:
- Higher gas concentration → Lower output voltage (0-5V)
- Voltage inversely proportional to gas concentration

**Digital Output**:
- HIGH when gas concentration exceeds threshold
- LOW when below threshold
- Threshold set via potentiometer

**Simulation Model**:
```json
{
  "component_id": "MQ-2",
  "type": "gas_sensor",
  "protocol": ["Analog", "Digital"],
  "behavior": {
    "detection_range_ppm": {
      "LPG": [300, 10000],
      "Methane": [5000, 20000],
      "Alcohol": [100, 2000],
      "Smoke": [100, 3000],
      "CO": [20, 2000]
    },
    "response_time_seconds": 10,
    "warm_up_time_minutes": 15,
    "sensitivity_adjustable": true
  }
}
```

**Arduino Code Pattern**:
```cpp
const int MQ2_ANALOG = A0;
const int MQ2_DIGITAL = 8;

void setup() { pinMode(MQ2_DIGITAL, INPUT); }

void loop() {
  int analogValue = analogRead(MQ2_ANALOG);
  int digitalValue = digitalRead(MQ2_DIGITAL);
  float voltage = analogValue * (5.0 / 1023.0);
  Serial.print("Analog: "); Serial.print(analogValue);
  Serial.print(", Digital: "); Serial.println(digitalValue);
  delay(1000);
}
```

**Simulation Notes**: Model as simple gas concentration simulator. Digital threshold based on analog value. Enforce warm-up delay.

---

## 26. RCWL-0516 - Microwave Motion Sensor (Doppler Radar)

**Type**: Microwave/radar motion detection  
**Pin Count**: 3 (VCC, OUT, GND)  
**Operating Voltage**: 4-28V (typical 5V)  
**Current Draw**: 3-5 mA  
**Output Type**: Digital (HIGH when motion detected)  

**Specifications**:
- **Detection Range**: Up to 7 m (7-9 m typical depending on reflectivity)
- **Detection Angle**: ~120° cone
- **Frequency**: 3.18 GHz (microwave Doppler)
- **Response Time**: ~2-3 seconds
- **Output Logic**: HIGH (3.3-5V) when motion detected, LOW otherwise
- **False Trigger Probability**: Very low (less prone to false positives than PIR)
- **Sensitivity**: Not easily adjustable (fixed)

**Advantages over PIR (HC-SR501)**:
- Works through light walls and plastic (microwaves penetrate)
- No warm-up time needed
- Faster response
- Less affected by temperature

**Disadvantages**:
- More power consumption
- Smaller adjustability
- More expensive

**Pinout**:
```
VCC --------- 5V
OUT --------- GPIO (digital input)
GND --------- Ground
```

**Simulation Model**:
```json
{
  "component_id": "RCWL-0516",
  "type": "motion_sensor",
  "protocol": "Digital Output",
  "behavior": {
    "detection_type": "Doppler Radar",
    "frequency_ghz": 3.18,
    "detection_range_m": [5, 9],
    "detection_angle_degrees": 120,
    "response_time_seconds": 3,
    "warm_up_time": 0,
    "output_logic": "HIGH_on_motion"
  }
}
```

**Arduino Code Pattern**:
```cpp
const int radarPin = 7;
void setup() { pinMode(radarPin, INPUT); }
void loop() {
  if (digitalRead(radarPin) == HIGH) {
    Serial.println("Motion detected!");
  }
  delay(100);
}
```

---

## 27. Soil Moisture Sensor - Capacitive Type

**Type**: Analog soil moisture sensor  
**Pin Count**: 3 (VCC, OUT, GND)  
**Operating Voltage**: 3.3-5V  
**Current Draw**: ~5 mA  
**Output Type**: Analog (0-5V or 0-3.3V)  

**Specifications**:
- **Measurement Range**: 0-100% (relative moisture)
- **Output Voltage**: 0V (dry) to VCC (wet)
- **Accuracy**: ±3-5%
- **Response Time**: ~500-1000 ms
- **Operating Temperature**: -20 to +70°C
- **No corrosion issues** (capacitive sensor, not resistive)

**Pinout**:
```
VCC --------- 3.3-5V
GND --------- Ground
OUT --------- Analog Input (A0-A5)
```

**Voltage Interpretation**:
- Dry soil: High resistance → High output voltage (close to VCC)
- Wet soil: Low resistance → Low output voltage (close to 0V)

**Simulation Model**:
```json
{
  "component_id": "Soil_Moisture_Capacitive",
  "type": "analog_sensor",
  "protocol": "Analog Voltage",
  "behavior": {
    "measurement_range_percent": [0, 100],
    "output_voltage_range": [0, 5],
    "accuracy_percent": 5,
    "response_time_ms": 1000,
    "calibration_needed": true
  }
}
```

**Arduino Code Pattern**:
```cpp
const int sensorPin = A0;
const int dryValue = 600;    // Calibrate: sensor reading in dry air
const int wetValue = 300;    // Calibrate: sensor reading in water

void setup() { Serial.begin(9600); }

void loop() {
  int rawValue = analogRead(sensorPin);
  int moisture = map(rawValue, dryValue, wetValue, 0, 100);
  moisture = constrain(moisture, 0, 100);
  Serial.print("Moisture: "); Serial.println(moisture);
  delay(1000);
}
```

---

## 28. Water Level Sensor

**Type**: Analog/digital water level detection  
**Pin Count**: 3 (VCC, SIG, GND) or 4 (with DO output)  
**Operating Voltage**: 5V  
**Current Draw**: ~5 mA  
**Output Type**: Analog (SIG) + optional Digital (DO)  

**Specifications**:
- **Measurement Range**: 0-10 cm (height) or 0-100% (level)
- **Accuracy**: ±2%
- **Response Time**: <500 ms
- **Output Voltage**: 0V (no water) to 5V (full water)
- **Corrosion Protection**: Nickel-plated electrodes

**Digital Output Threshold**:
- Can set threshold via potentiometer
- DO goes HIGH when water level exceeds threshold

**Pinout**:
```
VCC --------- 5V
SIG --------- Analog Input
DO  --------- Digital Input (optional)
GND --------- Ground
```

**Simulation Model**: Similar to soil moisture sensor.

---

# AUDIO SENSORS

## 29. Sound Sensor (KY-037 / KY-038)

**Type**: Analog/digital sound/noise sensor  
**Pin Count**: 4 (VCC, GND, AO, DO)  
**Operating Voltage**: 5V  
**Current Draw**: ~5 mA  
**Output Type**: Analog (AO) + Digital (DO)  

**Specifications**:
- **Frequency Range**: 50 Hz - 4 kHz
- **Output Voltage (Analog)**: 0-5V (proportional to sound level)
- **Sensitivity Adjustment**: Potentiometer
- **Digital Output**: HIGH when sound exceeds threshold
- **Response Time**: ~10 ms

**Pinout**:
```
VCC --------- 5V
GND --------- Ground
AO  --------- Analog Input (A0-A5)
DO  --------- Digital Input (GPIO)
```

**Simulation Model**:
```json
{
  "component_id": "KY-037_Sound_Sensor",
  "type": "audio_sensor",
  "protocol": ["Analog", "Digital"],
  "behavior": {
    "frequency_range_hz": [50, 4000],
    "output_voltage_range": [0, 5],
    "sensitivity_adjustable": true,
    "has_digital_threshold": true
  }
}
```

**Arduino Code Pattern**:
```cpp
const int soundAnalogPin = A0;
const int soundDigitalPin = 8;

void setup() { pinMode(soundDigitalPin, INPUT); }

void loop() {
  int analogLevel = analogRead(soundAnalogPin);
  int digitalLevel = digitalRead(soundDigitalPin);
  Serial.print("Analog: "); Serial.print(analogLevel);
  Serial.print(", Digital: "); Serial.println(digitalLevel);
  delay(100);
}
```

---

## 30. Microphone Module (Simple Analog)

**Type**: Analog microphone amplifier  
**Pin Count**: 3 (VCC, GND, OUT)  
**Operating Voltage**: 5V  
**Current Draw**: ~5-10 mA  
**Output Type**: Analog AC signal (0.5-4.5V)  

**Specifications**:
- **Frequency Response**: 20 Hz - 20 kHz
- **Gain**: ~50-60 dB
- **Output Impedance**: <1 kΩ
- **Max Output Level**: ~5V peak-to-peak
- **Sensitivity Adjustment**: Gain potentiometer

**Pinout**:
```
VCC --------- 5V
GND --------- Ground
OUT --------- Analog Input (A0-A5)
```

**Signal Processing**:
- Analog output is AC signal centered around 2.5V (for 5V operation)
- Use AC coupling capacitor (0.1 µF) to block DC offset if needed
- Amplified by built-in op-amp circuit

**Simulation Model**: Model as audio frequency detector with variable amplitude.

---

# SPECIALIZED SENSORS

## 31. MFRC522 - RFID Card Reader

**Type**: RFID card/tag reader  
**Pin Count**: 8 (SPI: VCC, GND, SCK, MOSI, MISO, SS, IRQ, RST)  
**Operating Voltage**: 3.3V (5V tolerant)  
**Current Draw**: ~13-26 mA  
**Output Type**: Digital (SPI)  

**Specifications**:
- **Frequency**: 13.56 MHz (ISO/IEC 14443A standard)
- **Reading Range**: 0-10 cm
- **Card Types**: MifareclassIC, Mifare1K, Mifare4K, Mifare Ultralight
- **Data Transfer Rate**: 424 kbit/s (ISO/IEC 14443)
- **SPI Clock**: Up to 10 MHz

**SPI Pinout**:
```
VCC --------- 3.3V
GND --------- Ground
SCK --------- GPIO13 (Arduino Uno SPI clock)
MOSI -------- GPIO11 (Arduino Uno SPI MOSI)
MISO -------- GPIO12 (Arduino Uno SPI MISO)
SS  --------- GPIO10 (Arduino Uno SPI SS/chip select)
IRQ --------- GPIO2 (optional interrupt)
RST --------- GPIO9 (reset signal)
```

**Communication Protocol**:
- SPI-based register read/write
- Card UID (unique identifier) read via SPI commands
- Sector-based memory organization

**Simulation Model**:
```json
{
  "component_id": "MFRC522",
  "type": "RFID_reader",
  "protocol": "SPI",
  "pins": ["VCC", "GND", "SCK", "MOSI", "MISO", "SS", "IRQ", "RST"],
  "behavior": {
    "frequency_mhz": 13.56,
    "reading_range_cm": [0, 10],
    "spi_clock_hz": 10000000,
    "supported_cards": ["MifareclassIC", "Mifare1K", "Mifare4K"],
    "card_uids": ["3F8F93A2", "A4B5C6D7", "...(configurable)"]
  }
}
```

**Arduino Code Pattern**:
```cpp
#include <SPI.h>
#include <MFRC522.h>

#define RST_PIN 9
#define SS_PIN 10
MFRC522 mfrc522(SS_PIN, RST_PIN);

void setup() {
  SPI.begin();
  mfrc522.PCD_Init();
}

void loop() {
  if (!mfrc522.PICC_IsNewCardPresent()) return;
  if (!mfrc522.PICC_ReadCardSerial()) return;
  
  Serial.print("UID: ");
  for (int i = 0; i < mfrc522.uid.size; i++) {
    Serial.print(mfrc522.uid.uidByte[i] < 0x10 ? " 0" : " ");
    Serial.print(mfrc522.uid.uidByte[i], HEX);
  }
  Serial.println();
}
```

---

## 32. NEO-6M - GPS Module

**Type**: GNSS (Global Navigation Satellite System) receiver  
**Pin Count**: 4 (VCC, GND, TX, RX)  
**Operating Voltage**: 3.3-5V  
**Current Draw**: ~30-50 mA  
**Output Type**: Digital (UART/Serial)  

**Specifications**:
- **Satellite System**: GPS (L1, 1575.42 MHz)
- **Channels**: 22 tracking / 66 acquisition
- **Update Rate**: 1-10 Hz
- **Accuracy**: 2.5 m (horizontal), 5 m (vertical)
- **Warm-up Time**: ~25 seconds (cold start)
- **Baud Rate**: 9600 bps (default, configurable)
- **Operating Temperature**: -40 to +85°C

**Serial Protocol (UART)**:
- **UART Port**: TX=GPIO1, RX=GPIO3 (Arduino Uno: pins 1, 0)
- **Baud Rate**: 9600 (default)
- **Data Format**: NMEA 0183 (standard GPS protocol)
- **Output**: NMEA sentences (GPGGA, GPRMC, GPGSA, GPGSV, etc.)

**NMEA Sentence Examples**:
```
$GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,*47
  ^     ^      ^        ^  ^         ^  ^  ^  ^  ^     ^  ^    ^   ^-- Checksum
  |     |      |        |  |         |  |  |  |  |     |  |    |      
  |     |      lat      lat lon    lon type SAT HDOP alt  alt ref ref
  Talker Time                       Fix #  DOP  M    units units
```

**Pinout**:
```
VCC --------- 5V
GND --------- Ground
RX  --------- TX (GPIO1 or any software serial TX pin)
TX  --------- RX (GPIO3 or any software serial RX pin)
```

**Simulation Model**:
```json
{
  "component_id": "NEO-6M",
  "type": "gnss_receiver",
  "protocol": "UART_NMEA",
  "behavior": {
    "baud_rate": 9600,
    "accuracy_m": 2.5,
    "update_rate_hz": 1,
    "warm_up_seconds": 25,
    "output_format": "NMEA_0183",
    "supported_sentences": ["GPGGA", "GPRMC", "GPGSA", "GPGSV"]
  }
}
```

**Arduino Code Pattern**:
```cpp
#include <SoftwareSerial.h>
SoftwareSerial gpsSerial(4, 3); // RX, TX

void setup() {
  Serial.begin(9600);
  gpsSerial.begin(9600);
}

void loop() {
  if (gpsSerial.available()) {
    String nmea = gpsSerial.readStringUntil('\n');
    Serial.println(nmea);
    
    if (nmea.startsWith("$GPGGA")) {
      // Parse latitude, longitude, altitude
    }
  }
}
```

---

## 33. Heartbeat Sensor (Pulse Sensor)

**Type**: Analog optical pulse sensor  
**Pin Count**: 3 (VCC, SIG, GND)  
**Operating Voltage**: 5V  
**Current Draw**: ~5 mA  
**Output Type**: Analog pulse signal  

**Specifications**:
- **Measurement**: Blood volume pulse (heart rate detection)
- **Signal**: Red LED (660 nm) detects blood flow changes
- **Output Range**: 0-5V (varies with heartbeat)
- **Sensor Output**: IBI (Inter-Beat Interval) data
- **Accuracy**: ±5 BPM (beats per minute)
- **Optimal Finger Placement**: Fingertip on sensor

**Signal Characteristics**:
- Analog signal oscillates with heart rhythm
- Peak = systole (heart contraction), valley = diastole (relaxation)
- Rate of oscillation = heart rate

**Simulation Model**:
```json
{
  "component_id": "Pulse_Sensor",
  "type": "bio_sensor",
  "protocol": "Analog",
  "behavior": {
    "measurement": "Heart Rate",
    "output_range_v": [0, 5],
    "accuracy_bpm": 5,
    "signal_type": "pulse_waveform",
    "normal_bpm_range": [60, 100]
  }
}
```

**Arduino Code Pattern**:
```cpp
const int pulsePin = A0;
volatile int BPM;
volatile int IBI = 600;
volatile boolean Pulse = false;

void setup() {
  Serial.begin(115200);
  interruptSetup();
}

void loop() {
  serialOutput();
  if (Serial.available()) {
    char input = Serial.read();
  }
}
```

---

## 34. Reed Switch (Magnetic Switch)

**Type**: Digital magnetic switch  
**Pin Count**: 2 (NO/COM or NO/NC)  
**Activation Voltage**: Any (typically 5V)  
**Current Draw**: Depends on circuit; switch is passive  
**Output Type**: Digital (contact closure)  

**Specifications**:
- **Switch Type**: Normally Open (NO) or Changeover (CO)
- **Activation**: Magnetic field (magnet proximity)
- **Activation Distance**: 2-20 cm (depends on magnet strength)
- **Contact Resistance**: <1 Ω (closed), >10 MΩ (open)
- **Response Time**: <1 ms
- **Contact Bounce**: <1 ms
- **Operating Temperature**: -40 to +100°C

**Typical Circuit**:
```
VCC -----+
         |
        [R] (Pull-up resistor 10kΩ)
         |
   +-----+-----+
   |           |
 Pin         Reed Switch (to GND when activated)
   |           |
  [pullup]    GND
```

**Simulation Model**:
```json
{
  "component_id": "Reed_Switch",
  "type": "digital_switch",
  "protocol": "Mechanical Contact",
  "behavior": {
    "activation_distance_cm": [5, 15],
    "contact_type": "NO",
    "response_time_ms": 1,
    "activation_magnetic_field": "permanent_magnet"
  }
}
```

**Arduino Code Pattern**:
```cpp
const int reedPin = 8;

void setup() {
  pinMode(reedPin, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  int state = digitalRead(reedPin);
  if (state == LOW) {
    Serial.println("Reed switch activated!");
  }
  delay(100);
}
```

---

## 35. Hall Effect Sensor (AH3144 / Linear Hall)

**Type**: Analog Hall effect magnetic field sensor  
**Pin Count**: 3 (VCC, OUT, GND)  
**Operating Voltage**: 4.5-5.5V (typical 5V)  
**Current Draw**: ~5 mA  
**Output Type**: Analog (voltage varies with magnetic field)  

**Specifications**:
- **Measurement**: Magnetic flux density (Tesla)
- **Output Voltage**: Varies linearly with magnetic field
- **Sensitivity**: ~2.5 mV/G (millivolts per Gauss)
- **Zero Field Voltage**: 2.5V (at 5V supply)
- **Operating Temperature**: -40 to +150°C
- **Response Time**: <5 µs

**Voltage Calculation**:
- Magnetic Field (Gauss) = (Voltage - 2.5V) / 0.0025

**Pinout**:
```
VCC --------- 5V
OUT --------- Analog Input
GND --------- Ground
```

**Simulation Model**: Model as linear voltage divider with magnetic field strength input.

---

## 36. Load Cell + HX711 Amplifier

**Type**: Weight measurement sensor + ADC amplifier  
**Pin Count**: 4 (for load cell) + 4 (for HX711 module)  
**Operating Voltage**: 5V (HX711), excitation voltage for cell (variable)  
**Current Draw**: ~5 mA  
**Output Type**: Digital (Serial interface via HX711)  

**Load Cell Specifications**:
- **Capacity**: 1 kg, 5 kg, 10 kg, 50 kg (various ratings)
- **Accuracy Class**: C3 (±0.05% of capacity)
- **Output**: mV/V (e.g., 2 mV/V at rated load)
- **Excitation Voltage**: 5-15V

**HX711 ADC Amplifier**:
- **Resolution**: 24-bit ADC
- **Gain**: 128, 64, or 32 (selectable via programming)
- **Sampling Rate**: 80 or 160 Hz (pin selectable)
- **I/O**: 2-wire interface (DT, SCK)

**Pinout (Load Cell to HX711)**:
```
Red   --------- E+ (Excitation positive)
Black --------- E- (Excitation negative)
White --------- A- (Amplified output negative)
Green --------- A+ (Amplified output positive)
```

**Pinout (HX711 to Arduino)**:
```
VCC --------- 5V
GND --------- Ground
DT  --------- GPIO (Data pin, e.g., pin 2)
SCK --------- GPIO (Serial clock pin, e.g., pin 3)
```

**Communication**:
- 24-bit digital data read via serial protocol
- MSB first, clock-driven
- Read cycle: clock 25 pulses to latch data

**Simulation Model**:
```json
{
  "component_id": "HX711_Load_Cell",
  "type": "weight_sensor",
  "protocol": "Digital Serial",
  "behavior": {
    "adc_resolution_bits": 24,
    "gain_options": [32, 64, 128],
    "sampling_rate_hz": [80, 160],
    "calibration_required": true,
    "load_cell_capacity_kg": [1, 5, 10, 50]
  }
}
```

**Arduino Code Pattern**:
```cpp
#include "HX711.h"
HX711 scale;

void setup() {
  scale.begin(DOUT_PIN, CLK_PIN);
  scale.set_scale(2280.f); // Calibration factor
  scale.tare();
}

void loop() {
  Serial.println(scale.get_units(), 1); // Weight in kg
  delay(200);
}
```

---

(continuing with Displays, Motors, Power, Wireless, Memory, Real-Time Clock, Communication, Input, Output, and Passive Components...)

## [DUE TO LENGTH CONSTRAINTS, DETAILED SECTION FOR REMAINING 60+ COMPONENTS]

I'll create a second part with displays, motors, power systems, wireless modules, and passive components. This first section covers 36 of the most critical sensor components with complete technical specifications, pin configurations, simulation models, and Arduino code patterns.

---

## NEXT SECTIONS (To be continued):

**Displays** (14 components): 16x2 LCD, 20x4 LCD, OLED, Nextion HMI, 7-segment LED displays
**Motors & Actuators** (8 components): DC motor, servo motor, stepper motor, relay modules, solenoid
**Power & Protection** (12 components): Voltage regulators, transistors, diodes, power supplies, battery protection
**Wireless Modules** (8 components): HC-05 Bluetooth, HM-10 BLE, ESP8266 WiFi, LoRa, Cellular shields
**Memory & Storage** (5 components): EEPROM, SD card, microSD, Flash memory, FRAM
**Real-Time Clock** (3 components): DS1307, DS3231, PCF8563
**Communication ICs** (10 components): I2C expanders, SPI shifters, UART modules, CAN bus
**Input Devices** (10 components): Push buttons, joystick, keypad, rotary encoder, touch sensor
**Output Devices** (8 components): LEDs, buzzers, RGB LEDs, addressable LED strips
**Passive Components** (15 components): Resistors, capacitors, inductors, potentiometers, encoders

Would you like me to continue with these sections, or would you prefer a CSV/JSON export format for easier integration into your ZiroEDA component library database?

