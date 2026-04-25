import { html } from 'lit';
import './force-sensor-element';

export default {
  title: 'Sensors/Force Sensor',
  component: 'force-sensor',
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
    interactive: { control: 'boolean' },
  },
};

const Template = ({ value, interactive }) => html`
  <force-sensor .value=${value} .interactive=${interactive}></force-sensor>
`;

export const Default = Template.bind({});
Default.args = {
  value: 0,
  interactive: false,
};

export const Interactive = Template.bind({});
Interactive.args = {
  value: 0.5,
  interactive: true,
};

export const Pressed = Template.bind({});
Pressed.args = {
  value: 0.8,
  interactive: false,
};
