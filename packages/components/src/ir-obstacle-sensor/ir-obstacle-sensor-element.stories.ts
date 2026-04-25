import { html } from 'lit';
import './ir-obstacle-sensor-element';

export default {
  title: 'Sensors/IR Obstacle Sensor',
  component: 'ir-obstacle-sensor',
  argTypes: {
    ledPower: { control: 'boolean' },
    ledSignal: { control: 'boolean' },
    threshold: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
  },
  args: {
    ledPower: true,
    ledSignal: false,
    threshold: 0.5,
  },
};

interface StoryArgs {
  ledPower: boolean;
  ledSignal: boolean;
  threshold: number;
}

const Template = ({ ledPower, ledSignal, threshold }: StoryArgs) => html`
  <ir-obstacle-sensor
    .ledPower=${ledPower}
    .ledSignal=${ledSignal}
    .threshold=${threshold}
  ></ir-obstacle-sensor>
`;

export const Default = Template.bind({});
