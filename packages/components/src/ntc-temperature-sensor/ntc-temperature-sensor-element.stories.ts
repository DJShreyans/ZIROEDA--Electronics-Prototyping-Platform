import { html } from 'lit';
import './ntc-temperature-sensor-element';

export default {
  title: 'NTC Temperature Sensor',
  component: 'ntc-temperature-sensor',
};

const Template = () => html` <ntc-temperature-sensor></ntc-temperature-sensor> `;

export const Default = Template.bind({});
