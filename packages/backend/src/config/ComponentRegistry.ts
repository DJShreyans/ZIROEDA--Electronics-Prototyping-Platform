
import { 
  ArduinoUnoElement,
  ArduinoNanoElement,
  ArduinoMegaElement,
  LEDElement,
  PushbuttonElement,
  NeoPixelElement,
  ResistorElement,
  MembraneKeypadElement,
  PotentiometerElement,
  SlideSwitchElement,
  SSD1306Element,
  LCD1602Element,
  BuzzerElement,
  RotaryDialerElement,
  ServoElement,
  Dht22Element,
  HCSR04Element, // Fixed casing based on lint
  PhotoresistorSensorElement,
  MPU6050Element,
  Ds1307Element, // Fixed casing based on lint
  HX711Element,
  HeartBeatSensorElement,
  FlameSensorElement,
  PIRMotionSensorElement,
  SevenSegmentElement,
  GasSensorElement,
  AnalogJoystickElement,
  LCD2004Element,
  BigSoundSensorElement,
  RelayModuleElement, // Corrected
  RGBLedElement,
  NTCTemperatureSensorElement,
  IrObstacleSensorElement, // Corrected casing
  TTP223Element
} from '@ziroeda/components';

// Define the shape of the component definition
export interface ComponentDefinition {
  element: any; // The custom element class
  pins: PinInfo[];
}

export interface PinInfo {
  name: string;
  x: number;
  y: number;
  signals?: any[];
}

// Helper to extract pin info within a browser environment
const getPins = (ElementClass: any): PinInfo[] => {
  try {
    const instance = new ElementClass();
    return instance.pinInfo || [];
  } catch (e) {
    console.warn(`Failed to extract pins for ${ElementClass.name}`, e);
    return [];
  }
};

export const COMPONENT_REGISTRY: Record<string, ComponentDefinition> = {
  'wokwi-arduino-uno': { element: ArduinoUnoElement, pins: getPins(ArduinoUnoElement) },
  'wokwi-arduino-nano': { element: ArduinoNanoElement, pins: getPins(ArduinoNanoElement) },
  'wokwi-arduino-mega': { element: ArduinoMegaElement, pins: getPins(ArduinoMegaElement) },
  
  'wokwi-led': { element: LEDElement, pins: getPins(LEDElement) },
  'wokwi-rgb-led': { element: RGBLedElement, pins: getPins(RGBLedElement) },
  'wokwi-neopixel': { element: NeoPixelElement, pins: getPins(NeoPixelElement) },
  
  'wokwi-pushbutton': { element: PushbuttonElement, pins: getPins(PushbuttonElement) },
  'wokwi-slide-switch': { element: SlideSwitchElement, pins: getPins(SlideSwitchElement) },
  'wokwi-potentiometer': { element: PotentiometerElement, pins: getPins(PotentiometerElement) },
  'wokwi-membrane-keypad': { element: MembraneKeypadElement, pins: getPins(MembraneKeypadElement) },
  
  'wokwi-resistor': { element: ResistorElement, pins: getPins(ResistorElement) },
  
  'wokwi-lcd1602': { element: LCD1602Element, pins: getPins(LCD1602Element) },
  'wokwi-ssd1306': { element: SSD1306Element, pins: getPins(SSD1306Element) },
  
  'wokwi-buzzer': { element: BuzzerElement, pins: getPins(BuzzerElement) },
  'wokwi-servo': { element: ServoElement, pins: getPins(ServoElement) },
  
  'wokwi-dht22': { element: Dht22Element, pins: getPins(Dht22Element) },
  'wokwi-hc-sr04': { element: HCSR04Element, pins: getPins(HCSR04Element) },
  'wokwi-photoresistor-sensor': { element: PhotoresistorSensorElement, pins: getPins(PhotoresistorSensorElement) },
  'wokwi-mpu6050': { element: MPU6050Element, pins: getPins(MPU6050Element) },

  'wokwi-ds1307': { element: Ds1307Element, pins: getPins(Ds1307Element) },
  'wokwi-hx711': { element: HX711Element, pins: getPins(HX711Element) },
  'wokwi-heart-beat-sensor': { element: HeartBeatSensorElement, pins: getPins(HeartBeatSensorElement) },
  'wokwi-flame-sensor': { element: FlameSensorElement, pins: getPins(FlameSensorElement) },
  
  'wokwi-pir-motion-sensor': { element: PIRMotionSensorElement, pins: getPins(PIRMotionSensorElement) },
  'wokwi-7segment': { element: SevenSegmentElement, pins: getPins(SevenSegmentElement) },
  
  'wokwi-gas-sensor': { element: GasSensorElement, pins: getPins(GasSensorElement) },
  'wokwi-analog-joystick': { element: AnalogJoystickElement, pins: getPins(AnalogJoystickElement) },
  'wokwi-lcd2004': { element: LCD2004Element, pins: getPins(LCD2004Element) },
  'wokwi-big-sound-sensor': { element: BigSoundSensorElement, pins: getPins(BigSoundSensorElement) },
  
  // New Components
  'wokwi-relay': { element: RelayModuleElement, pins: getPins(RelayModuleElement) },
  'wokwi-ntc-temperature-sensor': { element: NTCTemperatureSensorElement, pins: getPins(NTCTemperatureSensorElement) },
  'wokwi-ir-obstacle-sensor': { element: IrObstacleSensorElement, pins: getPins(IrObstacleSensorElement) },
  'wokwi-ttp223': { element: TTP223Element, pins: getPins(TTP223Element) },
};

export const ArduinoUno = COMPONENT_REGISTRY['wokwi-arduino-uno'];

// Register aliases for Wokwi compatibility
// We create subclasses to ensure we can register a new tag for the same underlying element class
if (typeof customElements !== 'undefined') {
  Object.entries(COMPONENT_REGISTRY).forEach(([id, def]) => {
    if (!customElements.get(id)) {
      try {
        // Create an anonymous subclass to serve as the alias
        const AliasClass = class extends def.element {};
        customElements.define(id, AliasClass);
      } catch (e) {
        console.warn(`Failed to register alias for ${id}:`, e);
      }
    }
  });
}
