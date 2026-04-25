import { html } from 'lit';
import './soil-moisture-sensor-element';

export default {
  title: 'Sensors/Soil Moisture Sensor',
  component: 'soil-moisture-sensor',
  argTypes: {
    moisture: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    threshold: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    ledPower: { control: 'boolean' },
    ledSignal: { control: 'boolean' },
  },
  args: {
    moisture: 0,
    threshold: 0.5,
    ledPower: true,
    ledSignal: false,
  },
};

interface StoryArgs {
  moisture: number;
  threshold: number;
  ledPower: boolean;
  ledSignal: boolean;
}

const Template = ({ moisture, threshold, ledPower, ledSignal }: StoryArgs) => html`
  <soil-moisture-sensor
    .moisture=${moisture}
    .threshold=${threshold}
    .ledPower=${ledPower}
    .ledSignal=${ledSignal}
  ></soil-moisture-sensor>
`;

export const Default = Template.bind({});
