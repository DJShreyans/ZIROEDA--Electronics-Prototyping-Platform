import { html } from 'lit';
import './pir-motion-sensor-element';

export default {
  title: 'PIR Motion Sensor',
  component: 'pir-motion-sensor',
};

const Template = () => html` <pir-motion-sensor></pir-motion-sensor> `;

export const Default = Template.bind({});
