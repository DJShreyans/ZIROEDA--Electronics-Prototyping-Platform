import { html } from 'lit';
import { fontA02 } from './lcd1602-font-a02';
import './lcd2004-element';

export default {
  title: 'LCD2004',
  component: 'ele-lcd2004',
};

export const Lcd2004 = () => html`<ele-lcd2004 text="Hello World! LCD2004"></ele-lcd2004>`;
Lcd2004.storyName = 'Hello World';

export const BlueBackground = () =>
  html`<ele-lcd2004
    background="blue"
    color="white"
    text="Line 1              Line 2              Line 3              Line 4"
  ></ele-lcd2004>`;

export const I2cPins = () =>
  html`<ele-lcd2004 pins="i2c" text="I²C Pins" .font=${fontA02}></ele-lcd2004>`;
I2cPins.storyName = 'I2C Pins';

export const ScreenOnly = () =>
  html`<ele-lcd2004 .screenOnly=${true} text="Screen Only"></ele-lcd2004>`;
