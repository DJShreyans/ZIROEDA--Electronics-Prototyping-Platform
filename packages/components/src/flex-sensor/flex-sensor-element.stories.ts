import { html } from 'lit';
import './flex-sensor-element';

export default {
  title: 'Sensors/Flex Sensor',
  component: 'flex-sensor',
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 1, step: 0.1 } },
    interactive: { control: 'boolean' },
  },
};

const Template = ({ value, interactive }) => html`
  <flex-sensor .value=${value} .interactive=${interactive}></flex-sensor>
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

export const Bent = Template.bind({});
Bent.args = {
  value: 1, // 180 degrees
  interactive: false,
};
