import { html } from 'lit';
import './small-sound-sensor-element';

export default {
  title: 'Small Sound Sensor',
  component: 'small-sound-sensor',
  argTypes: {
    ledPower: { control: { type: 'boolean' } },
    ledSignal: { control: { type: 'boolean' } },
  },
  args: {
    ledPower: false,
    ledSignal: false,
  },
};

const Template = ({ ledPower, ledSignal }) =>
  html`<small-sound-sensor .ledPower=${ledPower} .ledSignal=${ledSignal}></small-sound-sensor>`;

export const Default = Template.bind({});
