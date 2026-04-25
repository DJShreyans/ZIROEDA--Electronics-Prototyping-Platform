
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
  TTP223Element,
  HC74165Element, // 74HC165 Shift Register
  HC74555Element, // 74HC555 CMOS Timer
  // New Components
  ESP32DevkitV1Element,
  NanoRP2040ConnectElement,
  FranzininhoElement,
  Bme280Element,
  Dht11Element,
  RainSensorElement,
  SoilMoistureSensorElement,
  FlexSensorElement,
  ForceSensorElement,
  TiltSwitchElement,
  SmallSoundSensorElement,
  HallEffectElement,
  IRReceiverElement,
  L298NMotorDriverElement,
  StepperMotorElement,
  BiaxialStepperElement,
  GearMotorElement,
  BldcMotorElement,
  ILI9341Element,
  LedBarGraphElement,
  LEDRingElement,
  NeopixelMatrixElement,
  KY040Element,
  SlidePotentiometerElement,
  DipSwitch8Element,
  IRRemoteElement,
  RotaryDialerElement,
  Pushbutton6mmElement,
  Battery9VElement,
  SolarPanelElement,
  CapacitorElement,
  CeramicCapacitorElement, // Added
  InductorElement,
  BreadboardElement,
  NE555Element,
  HC05Element,
  MicrosdCardElement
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

  // IC / Logic Components
  'wokwi-74hc165': { element: HC74165Element, pins: getPins(HC74165Element) },
  'wokwi-74hc555': { element: HC74555Element, pins: getPins(HC74555Element) },

  // Microcontrollers
  'wokwi-esp32-devkit-v1': { element: ESP32DevkitV1Element, pins: getPins(ESP32DevkitV1Element) },
  'wokwi-nano-rp2040-connect': { element: NanoRP2040ConnectElement, pins: getPins(NanoRP2040ConnectElement) },
  'wokwi-franzininho': { element: FranzininhoElement, pins: getPins(FranzininhoElement) },

  // Sensors
  'wokwi-bme280': { element: Bme280Element, pins: getPins(Bme280Element) },
  'wokwi-dht11': { element: Dht11Element, pins: getPins(Dht11Element) },
  'wokwi-rain-sensor': { element: RainSensorElement, pins: getPins(RainSensorElement) },
  'wokwi-soil-moisture-sensor': { element: SoilMoistureSensorElement, pins: getPins(SoilMoistureSensorElement) },
  'wokwi-flex-sensor': { element: FlexSensorElement, pins: getPins(FlexSensorElement) },
  'wokwi-force-sensor': { element: ForceSensorElement, pins: getPins(ForceSensorElement) },
  'wokwi-tilt-switch': { element: TiltSwitchElement, pins: getPins(TiltSwitchElement) },
  'wokwi-sound-sensor': { element: SmallSoundSensorElement, pins: getPins(SmallSoundSensorElement) },
  'wokwi-hall-effect-sensor': { element: HallEffectElement, pins: getPins(HallEffectElement) },
  'wokwi-ir-receiver': { element: IRReceiverElement, pins: getPins(IRReceiverElement) },

  // Motors
  'wokwi-l298n-motor-driver': { element: L298NMotorDriverElement, pins: getPins(L298NMotorDriverElement) },
  'wokwi-stepper-motor': { element: StepperMotorElement, pins: getPins(StepperMotorElement) },
  'wokwi-biaxial-stepper': { element: BiaxialStepperElement, pins: getPins(BiaxialStepperElement) },
  'wokwi-gear-motor': { element: GearMotorElement, pins: getPins(GearMotorElement) },
  'wokwi-bldc-motor': { element: BldcMotorElement, pins: getPins(BldcMotorElement) },

  // Displays & LEDs
  'wokwi-ili9341': { element: ILI9341Element, pins: getPins(ILI9341Element) },
  'wokwi-led-bar-graph': { element: LedBarGraphElement, pins: getPins(LedBarGraphElement) },
  'wokwi-led-ring': { element: LEDRingElement, pins: getPins(LEDRingElement) },
  'wokwi-neopixel-matrix': { element: NeopixelMatrixElement, pins: getPins(NeopixelMatrixElement) },

  // Switches
  'wokwi-ky-040': { element: KY040Element, pins: getPins(KY040Element) },
  'wokwi-slide-potentiometer': { element: SlidePotentiometerElement, pins: getPins(SlidePotentiometerElement) },
  'wokwi-dip-switch-8': { element: DipSwitch8Element, pins: getPins(DipSwitch8Element) },
  'wokwi-ir-remote': { element: IRRemoteElement, pins: getPins(IRRemoteElement) },
  'wokwi-rotary-dialer': { element: RotaryDialerElement, pins: getPins(RotaryDialerElement) },
  'wokwi-pushbutton-6mm': { element: Pushbutton6mmElement, pins: getPins(Pushbutton6mmElement) },

  // Power
  'wokwi-battery-9v': { element: Battery9VElement, pins: getPins(Battery9VElement) },
  'wokwi-solar-panel': { element: SolarPanelElement, pins: getPins(SolarPanelElement) },

  // Passives
  'wokwi-capacitor': { element: CapacitorElement, pins: getPins(CapacitorElement) },
  'wokwi-ceramic-capacitor': { element: CeramicCapacitorElement, pins: getPins(CeramicCapacitorElement) }, // Added
  'wokwi-inductor': { element: InductorElement, pins: getPins(InductorElement) },

  // Misc
  'wokwi-breadboard': { element: BreadboardElement, pins: getPins(BreadboardElement) },
  'wokwi-ne555': { element: NE555Element, pins: getPins(NE555Element) },
  'wokwi-hc05': { element: HC05Element, pins: getPins(HC05Element) },
  'wokwi-microsd-card': { element: MicrosdCardElement, pins: getPins(MicrosdCardElement) },

};

export const ArduinoUno = COMPONENT_REGISTRY['wokwi-arduino-uno'];

// Register aliases for Wokwi compatibility
// We create subclasses to ensure we can register a new tag for the same underlying element class
if (typeof customElements !== 'undefined') {
  Object.entries(COMPONENT_REGISTRY).forEach(([id, def]) => {
    if (!customElements.get(id)) {
      try {
        // Create an anonymous subclass to serve as the alias
        const AliasClass = class extends def.element { };
        customElements.define(id, AliasClass);
      } catch (e) {
        console.warn(`Failed to register alias for ${id}:`, e);
      }
    }
  });
}
