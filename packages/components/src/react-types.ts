/* eslint-disable @typescript-eslint/no-namespace */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { SevenSegmentElement } from './7segment';
import { ArduinoUnoElement } from './arduino-uno';
import { BuzzerElement } from './buzzer';
import { LCD1602Element } from './lcd1602';
import { LEDElement } from './led';
import { MembraneKeypadElement } from './membrane-keypad';
import { NeoPixelElement } from './neopixel';
import { NeopixelMatrixElement } from './neopixel-matrix';
import { PotentiometerElement } from './potentiometer';
import { PushbuttonElement } from './pushbutton';
import { Pushbutton6mmElement } from './pushbutton-6mm';
import { ResistorElement } from './resistor';
import { RotaryDialerElement } from './rotary-dialer';
import { SSD1306Element } from './ssd1306';
import { ServoElement } from './servo';
import { DHT22Element } from './dht22';
import { ArduinoMegaElement } from './arduino-mega';
import { ArduinoNanoElement } from './arduino-nano';
import { Ds1307Element } from './ds1307';
import { LEDRingElement } from './led-ring';
import { SlideSwitchElement } from './slide-switch';
import { HCSR04Element } from './hc-sr04';
import { LCD2004Element } from './lcd2004';
import { AnalogJoystickElement } from './analog-joystick';
import { SlidePotentiometerElement } from './slide-potentiometer';
import { IRReceiverElement } from './ir-receiver';
import { IRRemoteElement } from './ir-remote';
import { PIRMotionSensorElement } from './pir-motion-sensor';
import { NTCTemperatureSensorElement } from './ntc-temperature-sensor';
import { HeartBeatSensorElement } from './heart-beat-sensor';
import { TiltSwitchElement } from './tilt-switch';
import { FlameSensorElement } from './flame-sensor';
import { GasSensorElement } from './gas-sensor';
import { FranzininhoElement } from './franzininho';
import { NanoRP2040ConnectElement } from './nano-rp2040-connect';
import { SmallSoundSensorElement } from './small-sound-sensor';
import { BigSoundSensorElement } from './big-sound-sensor';
import { MPU6050Element } from './mpu6050';
import { ESP32DevkitV1Element } from './esp32-devkit-v1';
import { KY040Element } from './ky-040';
import { PhotoresistorSensorElement } from './photoresistor-sensor';
import { RGBLedElement } from './rgb-led';
import { ILI9341Element } from './ili9341';
import { LedBarGraphElement } from './led-bar-graph';
import { MicrosdCardElement } from './microsd-card';
import { DipSwitch8Element } from './dip-switch-8';
import { StepperMotorElement } from './stepper-motor';
import { HX711Element } from './hx711';
import { KS2EMDC5Element } from './ks2e-m-dc5';
import { BiaxialStepperElement } from './biaxial-stepper';
import type React from 'react';
import { IrObstacleSensorElement } from './ir-obstacle-sensor';
import { BldcMotorElement } from './bldc-motor';
import { SoilMoistureSensorElement } from './soil-moisture-sensor';

type WokwiElement<T> = Partial<T> & React.ClassAttributes<T>;

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'ele-7segment': WokwiElement<SevenSegmentElement>;
      'arduino-uno': WokwiElement<ArduinoUnoElement>;
      'ele-lcd1602': WokwiElement<LCD1602Element>;
      'ele-led': WokwiElement<LEDElement>;
      'ele-neopixel': WokwiElement<NeoPixelElement>;
      'ele-pushbutton': WokwiElement<PushbuttonElement>;
      'pushbutton-6mm': WokwiElement<Pushbutton6mmElement>;
      'ele-resistor': WokwiElement<ResistorElement>;
      'membrane-keypad': WokwiElement<MembraneKeypadElement>;
      'ele-potentiometer': WokwiElement<PotentiometerElement>;
      'neopixel-matrix': WokwiElement<NeopixelMatrixElement>;
      'ele-ssd1306': WokwiElement<SSD1306Element>;
      'ele-buzzer': WokwiElement<BuzzerElement>;
      'rotary-dialer': WokwiElement<RotaryDialerElement>;
      'ele-servo': WokwiElement<ServoElement>;
      'ele-dht22': WokwiElement<DHT22Element>;
      'arduino-mega': WokwiElement<ArduinoMegaElement>;
      'arduino-nano': WokwiElement<ArduinoNanoElement>;
      'ele-ds1307': WokwiElement<Ds1307Element>;
      'neopixel-ring': WokwiElement<LEDRingElement>;
      'slide-switch': WokwiElement<SlideSwitchElement>;
      'hc-sr04': WokwiElement<HCSR04Element>;
      'ele-lcd2004': WokwiElement<LCD2004Element>;
      'analog-joystick': WokwiElement<AnalogJoystickElement>;
      'slide-potentiometer': WokwiElement<SlidePotentiometerElement>;
      'ir-receiver': WokwiElement<IRReceiverElement>;
      'ir-remote': WokwiElement<IRRemoteElement>;
      'pir-motion-sensor': WokwiElement<PIRMotionSensorElement>;
      'ntc-temperature-sensor': WokwiElement<NTCTemperatureSensorElement>;
      'heart-beat-sensor': WokwiElement<HeartBeatSensorElement>;
      'tilt-switch': WokwiElement<TiltSwitchElement>;
      'flame-sensor': WokwiElement<FlameSensorElement>;
      'gas-sensor': WokwiElement<GasSensorElement>;
      'ele-franzininho': WokwiElement<FranzininhoElement>;
      'nano-rp2040-connect': WokwiElement<NanoRP2040ConnectElement>;
      'small-sound-sensor': WokwiElement<SmallSoundSensorElement>;
      'big-sound-sensor': WokwiElement<BigSoundSensorElement>;
      'ele-mpu6050': WokwiElement<MPU6050Element>;
      'esp32-devkit-v1': WokwiElement<ESP32DevkitV1Element>;
      'ky-040': WokwiElement<KY040Element>;
      'photoresistor-sensor': WokwiElement<PhotoresistorSensorElement>;
      'rgb-led': WokwiElement<RGBLedElement>;
      'ele-ili9341': WokwiElement<ILI9341Element>;
      'led-bar-graph': WokwiElement<LedBarGraphElement>;
      'microsd-card': WokwiElement<MicrosdCardElement>;
      'dip-switch-8': WokwiElement<DipSwitch8Element>;
      'stepper-motor': WokwiElement<StepperMotorElement>;
      'ele-hx711': WokwiElement<HX711Element>;
      'ks2e-m-dc5': WokwiElement<KS2EMDC5Element>;
      'biaxial-stepper': WokwiElement<BiaxialStepperElement>;
      'ir-obstacle-sensor': WokwiElement<IrObstacleSensorElement>;
      'bldc-motor': WokwiElement<BldcMotorElement>;
      'soil-moisture-sensor': WokwiElement<SoilMoistureSensorElement>;
    }
  }
}
