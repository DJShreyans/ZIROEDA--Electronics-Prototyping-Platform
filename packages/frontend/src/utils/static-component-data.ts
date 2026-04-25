
import { ComponentType } from '@ziroeda/shared';

interface PinDef {
  name: string;
  x: number;
  y: number;
}

interface ComponentSpec {
  width: number;
  height: number;
  pins: PinDef[];
}

export const STATIC_COMPONENT_DATA: Record<string, ComponentSpec> = {
  'wokwi-arduino-uno': {
    width: 274.318110239478,
    height: 201.600000002394,
    pins: [
      { name: "A5.2", x: 87, y: 9 }, { name: "A4.2", x: 97, y: 9 }, { name: "AREF", x: 106, y: 9 }, { name: "GND.1", x: 115.5, y: 9 },
      { name: "13", x: 125, y: 9 }, { name: "12", x: 134.5, y: 9 }, { name: "11", x: 144, y: 9 }, { name: "10", x: 153.5, y: 9 },
      { name: "9", x: 163, y: 9 }, { name: "8", x: 173, y: 9 }, { name: "7", x: 189, y: 9 }, { name: "6", x: 198.5, y: 9 },
      { name: "5", x: 208, y: 9 }, { name: "4", x: 217.5, y: 9 }, { name: "3", x: 227, y: 9 }, { name: "2", x: 236.5, y: 9 },
      { name: "1", x: 246, y: 9 }, { name: "0", x: 255.5, y: 9 }, { name: "IOREF", x: 131, y: 191.5 }, { name: "RESET", x: 140.5, y: 191.5 },
      { name: "3.3V", x: 150, y: 191.5 }, { name: "5V", x: 160, y: 191.5 }, { name: "GND.2", x: 169.5, y: 191.5 }, { name: "GND.3", x: 179, y: 191.5 },
      { name: "VIN", x: 188.5, y: 191.5 }, { name: "A0", x: 208, y: 191.5 }, { name: "A1", x: 217.5, y: 191.5 }, { name: "A2", x: 227, y: 191.5 },
      { name: "A3", x: 236.5, y: 191.5 }, { name: "A4", x: 246, y: 191.5 }, { name: "A5", x: 255.5, y: 191.5 }
    ]
  },
  'wokwi-arduino-nano': {
    width: 169.70078740359,
    height: 67.27559055198,
    pins: [
      { name: "12", x: 19.7, y: 4.8 }, { name: "11", x: 29.3, y: 4.8 }, { name: "10", x: 38.9, y: 4.8 }, { name: "9", x: 48.5, y: 4.8 },
      { name: "8", x: 58.1, y: 4.8 }, { name: "7", x: 67.7, y: 4.8 }, { name: "6", x: 77.3, y: 4.8 }, { name: "5", x: 86.9, y: 4.8 },
      { name: "4", x: 96.5, y: 4.8 }, { name: "3", x: 106.1, y: 4.8 }, { name: "2", x: 115.7, y: 4.8 }, { name: "GND.2", x: 125.3, y: 4.8 },
      { name: "RESET.2", x: 134.9, y: 4.8 }, { name: "0", x: 144.5, y: 4.8 }, { name: "1", x: 154.1, y: 4.8 }, { name: "13", x: 19.7, y: 62.4 },
      { name: "3.3V", x: 29.3, y: 62.4 }, { name: "AREF", x: 38.9, y: 62.4 }, { name: "A0", x: 48.5, y: 62.4 }, { name: "A1", x: 58.1, y: 62.4 },
      { name: "A2", x: 67.7, y: 62.4 }, { name: "A3", x: 77.3, y: 62.4 }, { name: "A4", x: 86.9, y: 62.4 }, { name: "A5", x: 96.5, y: 62.4 },
      { name: "A6", x: 106.1, y: 62.4 }, { name: "A7", x: 115.7, y: 62.4 }, { name: "5V", x: 125.3, y: 62.4 }, { name: "RESET", x: 134.9, y: 62.4 },
      { name: "GND.1", x: 144.5, y: 62.4 }, { name: "VIN", x: 154.1, y: 62.4 }, { name: "12.2", x: 163.7, y: 43.2 }, { name: "5V.2", x: 154.1, y: 43.2 },
      { name: "13.2", x: 163.7, y: 33.6 }, { name: "11.2", x: 154.1, y: 33.6 }, { name: "RESET.3", x: 163.7, y: 24 }, { name: "GND.3", x: 154.1, y: 24 }
    ]
  },
  'wokwi-arduino-mega': {
    width: 388.006299217206,
    height: 192.00000000228,
    pins: [
      { name: "SCL", x: 90, y: 9 }, { name: "SDA", x: 100, y: 9 }, { name: "AREF", x: 109, y: 9 }, { name: "GND.1", x: 119, y: 9 },
      { name: "13", x: 129, y: 9 }, { name: "12", x: 138, y: 9 }, { name: "11", x: 148, y: 9 }, { name: "10", x: 157.5, y: 9 },
      { name: "9", x: 167.5, y: 9 }, { name: "8", x: 177, y: 9 }, { name: "7", x: 190, y: 9 }, { name: "6", x: 200, y: 9 },
      { name: "5", x: 209.5, y: 9 }, { name: "4", x: 219, y: 9 }, { name: "3", x: 228.5, y: 9 }, { name: "2", x: 238, y: 9 },
      { name: "1", x: 247.5, y: 9 }, { name: "0", x: 257.5, y: 9 }, { name: "14", x: 270.5, y: 9 }, { name: "15", x: 280, y: 9 },
      { name: "16", x: 289.5, y: 9 }, { name: "17", x: 299, y: 9 }, { name: "18", x: 308.5, y: 9 }, { name: "19", x: 318.5, y: 9 },
      { name: "20", x: 328, y: 9 }, { name: "21", x: 337.5, y: 9 }, { name: "5V.1", x: 361, y: 8 }, { name: "5V.2", x: 371, y: 8 },
      { name: "22", x: 361, y: 17.5 }, { name: "23", x: 371, y: 17.5 }, { name: "24", x: 361, y: 27.25 }, { name: "25", x: 371, y: 27.25 },
      { name: "26", x: 361, y: 36.75 }, { name: "27", x: 371, y: 36.75 }, { name: "28", x: 361, y: 46.25 }, { name: "29", x: 371, y: 46.25 },
      { name: "30", x: 361, y: 56 }, { name: "31", x: 371, y: 56 }, { name: "32", x: 361, y: 65.5 }, { name: "33", x: 371, y: 65.5 },
      { name: "34", x: 361, y: 75 }, { name: "35", x: 371, y: 75 }, { name: "36", x: 361, y: 84.5 }, { name: "37", x: 371, y: 84.5 },
      { name: "38", x: 361, y: 94.25 }, { name: "39", x: 371, y: 94.25 }, { name: "40", x: 361, y: 103.75 }, { name: "41", x: 371, y: 103.75 },
      { name: "42", x: 361, y: 113.5 }, { name: "43", x: 371, y: 113.5 }, { name: "44", x: 361, y: 123 }, { name: "45", x: 371, y: 123 },
      { name: "46", x: 361, y: 132.75 }, { name: "47", x: 371, y: 132.75 }, { name: "48", x: 361, y: 142.25 }, { name: "49", x: 371, y: 142.25 },
      { name: "50", x: 361, y: 152 }, { name: "51", x: 371, y: 152 }, { name: "52", x: 361, y: 161.5 }, { name: "53", x: 371, y: 161.5 },
      { name: "GND.4", x: 361, y: 171.25 }, { name: "GND.5", x: 371, y: 171.25 }, { name: "IOREF", x: 136, y: 184.5 }, { name: "RESET", x: 145.5, y: 184.5 },
      { name: "3.3V", x: 155, y: 184.5 }, { name: "5V", x: 164.5, y: 184.5 }, { name: "GND.2", x: 174.25, y: 184.5 }, { name: "GND.3", x: 183.75, y: 184.5 },
      { name: "VIN", x: 193.5, y: 184.5 }, { name: "A0", x: 208.5, y: 184.5 }, { name: "A1", x: 218, y: 184.5 }, { name: "A2", x: 227.5, y: 184.5 },
      { name: "A3", x: 237.25, y: 184.5 }, { name: "A4", x: 246.75, y: 184.5 }, { name: "A5", x: 256.25, y: 184.5 }, { name: "A6", x: 266, y: 184.5 },
      { name: "A7", x: 275.5, y: 184.5 }, { name: "A8", x: 290.25, y: 184.5 }, { name: "A9", x: 300, y: 184.5 }, { name: "A10", x: 309.5, y: 184.5 },
      { name: "A11", x: 319.25, y: 184.5 }, { name: "A12", x: 328.75, y: 184.5 }, { name: "A13", x: 338.5, y: 184.5 }, { name: "A14", x: 348, y: 184.5 },
      { name: "A15", x: 357.75, y: 184.5 }
    ]
  },
  'wokwi-led': {
    width: 40,
    height: 50,
    pins: [{ name: "A", x: 25, y: 42 }, { name: "C", x: 15, y: 42 }]
  },
  'wokwi-resistor': {
    width: 59.130708662119496,
    height: 11.3385826773,
    pins: [{ name: "1", x: 0, y: 8 }, { name: "2", x: 58.8, y: 8 }]
  },
  'wokwi-pushbutton': {
    width: 67.2831496070982,
    height: 45.3543307092,
    pins: [{ name: "1.l", x: 0, y: 13 }, { name: "2.l", x: 0, y: 32 }, { name: "1.r", x: 67, y: 13 }, { name: "2.r", x: 67, y: 32 }]
  },
  'wokwi-slide-switch': {
    width: 40,
    height: 20,
    pins: [{ name: '1', x: 5, y: 20 }, { name: '2', x: 20, y: 20 }, { name: '3', x: 35, y: 20 }]
  },
  'wokwi-potentiometer': {
    width: 75.590551182,
    height: 75.590551182,
    pins: [{ name: "GND", x: 29, y: 68.5 }, { name: "SIG", x: 39, y: 68.5 }, { name: "VCC", x: 49, y: 68.5 }]
  },
  'wokwi-membrane-keypad': {
    width: 265.8,
    height: 344,
    pins: [
      { name: "R1", x: 100, y: 338 }, { name: "R2", x: 110, y: 338 }, { name: "R3", x: 119.5, y: 338 }, { name: "R4", x: 129, y: 338 },
      { name: "C1", x: 138.5, y: 338 }, { name: "C2", x: 148, y: 338 }, { name: "C3", x: 157.75, y: 338 }, { name: "C4", x: 167.5, y: 338 }
    ]
  },
  'wokwi-servo': {
    width: 170.0787401595,
    height: 119.54645669433299,
    pins: [{ name: "GND", x: 0, y: 50 }, { name: "V+", x: 0, y: 59.5 }, { name: "PWM", x: 0, y: 69 }]
  },
  'wokwi-hc-sr04': {
    width: 170.0787401595,
    height: 94.4881889775,
    pins: [{ name: "VCC", x: 71.3, y: 94.5 }, { name: "TRIG", x: 81.3, y: 94.5 }, { name: "ECHO", x: 91.3, y: 94.5 }, { name: "GND", x: 101.3, y: 94.5 }]
  },
  'wokwi-lcd1602': {
    width: 270,
    height: 70,
    pins: [
      { name: "VSS", x: 20, y: 15 }, { name: "VDD", x: 34, y: 15 }, { name: "V0", x: 48, y: 15 }, { name: "RS", x: 62, y: 15 },
      { name: "RW", x: 76, y: 15 }, { name: "E", x: 90, y: 15 }, { name: "D0", x: 104, y: 15 }, { name: "D1", x: 118, y: 15 },
      { name: "D2", x: 132, y: 15 }, { name: "D3", x: 146, y: 15 }, { name: "D4", x: 160, y: 15 }, { name: "D5", x: 174, y: 15 },
      { name: "D6", x: 188, y: 15 }, { name: "D7", x: 202, y: 15 }, { name: "A", x: 216, y: 15 }, { name: "K", x: 230, y: 15 }
    ]
  },
  'wokwi-ssd1306': {
    width: 150,
    height: 116,
    pins: [
      { name: "DATA", x: 36.5, y: 12.5 }, { name: "CLK", x: 45.5, y: 12.5 }, { name: "DC", x: 54.5, y: 12.5 }, { name: "RST", x: 64.5, y: 12.5 },
      { name: "CS", x: 74.5, y: 12.5 }, { name: "3V3", x: 83.5, y: 12.5 }, { name: "VIN", x: 93.5, y: 12.5 }, { name: "GND", x: 103.5, y: 12 }
    ]
  },
  'wokwi-dht22': {
    width: 57.07086614241,
    height: 116.73070866280351,
    pins: [{ name: "VCC", x: 15, y: 114.9 }, { name: "SDA", x: 24.5, y: 114.9 }, { name: "NC", x: 34.1, y: 114.9 }, { name: "GND", x: 43.8, y: 114.9 }]
  },
  'wokwi-7segment': {
    width: 50,
    height: 70,
    pins: [
      { name: 'G', x: 5, y: 0 }, { name: 'F', x: 15, y: 0 }, { name: 'COM.1', x: 25, y: 0 }, { name: 'A', x: 35, y: 0 }, { name: 'B', x: 45, y: 0 },
      { name: 'E', x: 5, y: 70 }, { name: 'D', x: 15, y: 70 }, { name: 'COM.2', x: 25, y: 70 }, { name: 'C', x: 35, y: 70 }, { name: 'DP', x: 45, y: 70 }
    ]
  },
  'wokwi-neopixel': { width: 40, height: 40, pins: [{ name: 'DOUT', x: 5, y: 35 }, { name: 'VDD', x: 15, y: 35 }, { name: 'VSS', x: 25, y: 35 }, { name: 'DIN', x: 35, y: 35 }] },
  'wokwi-buzzer': {
    width: 64.2519685047,
    height: 75.590551182,
    pins: [{ name: "1", x: 27, y: 84 }, { name: "2", x: 37, y: 84 }]
  },
  'wokwi-ne555': {
    width: 45.36,
    height: 37.8,
    pins: [
      { name: 'GND', x: 8, y: 38 }, { name: 'TRIG', x: 17.6, y: 38 }, { name: 'OUT', x: 27.2, y: 38 }, { name: 'RESET', x: 36.8, y: 38 },
      { name: 'CTRL', x: 36.8, y: 0 }, { name: 'THR', x: 27.2, y: 0 }, { name: 'DIS', x: 17.6, y: 0 }, { name: 'VCC', x: 8, y: 0 }
    ]
  },
  'wokwi-hc05': {
    width: 68.04,
    height: 151.2,
    pins: [
      { name: 'EN', x: 9.6, y: 148 },
      { name: 'VCC', x: 19.2, y: 148 },
      { name: 'GND', x: 28.8, y: 148 },
      { name: 'TXD', x: 38.4, y: 148 },
      { name: 'RXD', x: 48.0, y: 148 },
      { name: 'STATE', x: 57.6, y: 148 }
    ]
  },

  'wokwi-relay': {
    width: 119.07,
    height: 86.94,
    pins: [
      { name: 'S', x: 14.9, y: 69.1 }, { name: 'VCC', x: 24.8, y: 69.1 }, { name: 'GND', x: 34.8, y: 69.1 },
      { name: 'NO', x: 106.1, y: 21.8 }, { name: 'COM', x: 106.1, y: 43.6 }, { name: 'NC', x: 106.1, y: 65.4 }
    ]
  },

  'wokwi-pir-motion-sensor': {
    width: 90.7086614184,
    height: 92.4018897648768,
    pins: [{ name: 'VCC', x: 20, y: 80 }, { name: 'OUT', x: 40, y: 80 }, { name: 'GND', x: 60, y: 80 }]
  },
  'wokwi-photoresistor-sensor': {
    width: 173.669291340645,
    height: 61.481574803879695,
    pins: [{ name: "VCC", x: 172, y: 16 }, { name: "GND", x: 172, y: 26 }, { name: "DO", x: 172, y: 35.8 }, { name: "AO", x: 172, y: 45.5 }]
  },
  'wokwi-mpu6050': {
    width: 81.63779527656,
    height: 61.228346457419995,
    pins: [
      { name: "INT", x: 7.28, y: 5.78 }, { name: "AD0", x: 16.9, y: 5.78 }, { name: "XCL", x: 26.4, y: 5.78 }, { name: "XDA", x: 36, y: 5.78 },
      { name: "SDA", x: 45.6, y: 5.78 }, { name: "SCL", x: 55.2, y: 5.78 }, { name: "GND", x: 64.8, y: 5.78 }, { name: "VCC", x: 74.4, y: 5.78 }
    ]
  },
  'wokwi-battery-9v': {
    width: 120.96,
    height: 241.92,
    pins: [
      { name: '-', x: 37.8, y: 7.56 }, { name: '+', x: 83.16, y: 7.56 }
    ]
  },
  'wokwi-ds1307': {
    width: 100,
    height: 90,
    pins: [
      { name: 'GND', y: 15, x: 9.5 }, { name: '5V', y: 25, x: 9.5 },
      { name: 'SDA', y: 34.5, x: 9.5 }, { name: 'SCL', y: 44, x: 9.5 }, { name: 'SQW', y: 54, x: 9.5 }
    ]
  },
  'wokwi-capacitor': {
    width: 37.8,
    height: 75.6,
    pins: [
      { name: "-", x: 14.1, y: 75.6 }, { name: "+", x: 23.5, y: 75.6 }
    ]
  },
  'wokwi-ceramic-capacitor': {
    width: 30.24,
    height: 56.7,
    pins: [
      { name: "1", x: 10.08, y: 56.7 }, { name: "2", x: 20.16, y: 56.7 }
    ]
  },
  'wokwi-sound-sensor': {
    width: 133.1,
    height: 50.4,
    pins: [
      { name: 'AOUT', x: 2, y: 12.4 },
      { name: 'GND', x: 2, y: 22.1 },
      { name: 'VCC', x: 2, y: 31.9 },
      { name: 'DOUT', x: 2, y: 41.6 }
    ]
  },
  'wokwi-gear-motor': {
    width: 200,
    height: 300,
    pins: [
      { name: "+", x: 120, y: 260 }, { name: "-", x: 80, y: 260 }
    ]
  },
  'wokwi-bme280': {
    width: 51.22,
    height: 64.00,
    pins: [
      { name: 'VIN', x: 12.81, y: 53.76 },
      { name: 'GND', x: 22.41, y: 53.76 },
      { name: 'SCL', x: 32.01, y: 53.76 },
      { name: 'SDA', x: 41.62, y: 53.76 },
    ]
  },
  'wokwi-soil-moisture-sensor': {
    width: 132.3,
    height: 302.4,
    pins: [
      { name: 'VCC', x: 41.58, y: 20.79 },
      { name: 'GND', x: 56.7, y: 20.79 },
      { name: 'SIG', x: 71.82, y: 20.79 },
    ]
  },
  'wokwi-flex-sensor': {
    width: 56.7,
    height: 321.3,
    pins: [
      { name: '1', x: 23.55, y: 294.84 },
      { name: '2', x: 33.15, y: 294.84 }
    ]
  },
  'wokwi-force-sensor': {
    width: 68.04,
    height: 238.14,
    pins: [
      { name: '1', x: 29.77, y: 190.51 },
      { name: '2', x: 38.27, y: 190.51 }
    ]
  },
  'wokwi-hall-effect-sensor': {
    width: 38.4,
    height: 68.04,
    pins: [
      { name: 'VCC', x: 9.6, y: 58.59 },
      { name: 'GND', x: 19.2, y: 58.59 },
      { name: 'OUT', x: 28.8, y: 58.59 }
    ]
  },
  'wokwi-ttp223': {
    width: 90.72,
    height: 90.72,
    pins: [
      { name: 'SIG', x: 37.8, y: 90.72 },
      { name: 'VCC', x: 45.36, y: 90.72 },
      { name: 'GND', x: 52.92, y: 90.72 }
    ]
  },
  'wokwi-inductor': {
    width: 52.92,
    height: 52.92,
    pins: [
      { name: "1", x: 12.98, y: 49.92 }, { name: "2", x: 39.94, y: 49.92 }
    ]
  },
  'wokwi-hx711': {
    width: 150,
    height: 100,
    pins: [
      { name: 'GND', y: 26.5, x: 7 }, { name: 'DT', y: 36.3, x: 7 },
      { name: 'SCK', y: 46.2, x: 7 }, { name: 'VCC', y: 55, x: 7 }
    ]
  },
  'wokwi-heart-beat-sensor': {
    width: 100,
    height: 60,
    pins: [
      { name: 'GND', y: 17.8, x: 87 }, { name: 'VCC', y: 27.5, x: 87 }, { name: 'OUT', y: 37.5, x: 87 }
    ]
  },
  'wokwi-flame-sensor': {
    width: 210,
    height: 60,
    pins: [
      { name: 'VCC', y: 14.6, x: 199 }, { name: 'GND', y: 24.3, x: 199 },
      { name: 'DOUT', y: 34, x: 199 }, { name: 'AOUT', y: 43.7, x: 199 }
    ]
  },
  'wokwi-gas-sensor': {
    width: 137,
    height: 60,
    pins: [
      { name: 'AOUT', y: 16.5, x: 137 }, { name: 'DOUT', y: 26.4, x: 137 },
      { name: 'GND', y: 36.5, x: 137 }, { name: 'VCC', y: 46.2, x: 137 }
    ]
  },
  'wokwi-analog-joystick': {
    width: 103,
    height: 121,
    pins: [
      { name: 'VCC', x: 33, y: 115.8 }, { name: 'VERT', x: 42.6, y: 115.8 },
      { name: 'HORZ', x: 52.2, y: 115.8 }, { name: 'SEL', x: 61.8, y: 115.8 },
      { name: 'GND', x: 71.4, y: 115.8 }
    ]
  },
  'wokwi-big-sound-sensor': {
    width: 140,
    height: 51,
    pins: [
      { name: 'AOUT', y: 11, x: 0 }, { name: 'GND', y: 20.5, x: 0 },
      { name: 'VCC', y: 30.5, x: 0 }, { name: 'DOUT', y: 40.5, x: 0 }
    ]
  },
  'wokwi-lcd2004': {
    width: 338,
    height: 140,
    pins: [
      { name: "VSS", x: 20, y: 15 }, { name: "VDD", x: 34, y: 15 }, { name: "V0", x: 48, y: 15 }, { name: "RS", x: 62, y: 15 },
      { name: "RW", x: 76, y: 15 }, { name: "E", x: 90, y: 15 }, { name: "D0", x: 104, y: 15 }, { name: "D1", x: 118, y: 15 },
      { name: "D2", x: 132, y: 15 }, { name: "D3", x: 146, y: 15 }, { name: "D4", x: 160, y: 15 }, { name: "D5", x: 174, y: 15 },
      { name: "D6", x: 188, y: 15 }, { name: "D7", x: 202, y: 15 }, { name: "A", x: 216, y: 15 }, { name: "K", x: 230, y: 15 }
    ]
  },
  'wokwi-rgb-led': {
    width: 45,
    height: 50,
    pins: [
      { name: "R", x: 10, y: 45 }, { name: "G", x: 20, y: 45 }, { name: "B", x: 30, y: 45 }, { name: "COM", x: 40, y: 45 }
    ]
  },
  'wokwi-ntc-temperature-sensor': {
    width: 60,
    height: 40,
    pins: [
      { name: "GND", x: 10, y: 35 }, { name: "VCC", x: 25, y: 35 }, { name: "OUT", x: 40, y: 35 }
    ]
  },
  'wokwi-solar-panel': {
    width: 226.8,
    height: 226.8,
    pins: [
      { name: '-', x: 83.16, y: 11.34 }, { name: '+', x: 143.64, y: 11.34 }
    ]
  },
  'wokwi-74hc555': {
    width: 45.36,
    height: 37.8,
    pins: [
      { name: 'GND', x: 8, y: 38 }, { name: 'TRIG', x: 17.6, y: 38 }, { name: 'OUT', x: 27.2, y: 38 }, { name: 'RESET', x: 36.8, y: 38 },
      { name: 'VCC', x: 8, y: 0 }, { name: 'DIS', x: 17.6, y: 0 }, { name: 'THR', x: 27.2, y: 0 }, { name: 'CTRL', x: 36.8, y: 0 }
    ]
  },
  'wokwi-74hc165': {
    width: 83.16,
    height: 37.8,
    pins: [
      { name: 'SH/LD', x: 8, y: 38 }, { name: 'CLK', x: 17.6, y: 38 }, { name: 'E', x: 27.2, y: 38 }, { name: 'F', x: 36.8, y: 38 },
      { name: 'G', x: 46.4, y: 38 }, { name: 'H', x: 56.0, y: 38 }, { name: 'QH_N', x: 65.6, y: 38 }, { name: 'GND', x: 75.2, y: 38 },
      { name: 'VCC', x: 8, y: 0 }, { name: 'CLK_INH', x: 17.6, y: 0 }, { name: 'D', x: 27.2, y: 0 }, { name: 'C', x: 36.8, y: 0 },
      { name: 'B', x: 46.4, y: 0 }, { name: 'A', x: 56.0, y: 0 }, { name: 'SER', x: 65.6, y: 0 }, { name: 'QH', x: 75.2, y: 0 }
    ]
  }
};

export function getComponentDimensions(type: string) {
  const key = type.startsWith('wokwi-') ? type : `wokwi-${type}`;
  const spec = STATIC_COMPONENT_DATA[key];
  if (spec) return { width: spec.width, height: spec.height };
  // Default fallback for unknown components - make it visible enough
  return { width: 100, height: 100 };
}

export function getComponentSpec(type: string) {
  const key = type.startsWith('wokwi-') ? type : `wokwi-${type}`;
  return STATIC_COMPONENT_DATA[key] || null;
}
