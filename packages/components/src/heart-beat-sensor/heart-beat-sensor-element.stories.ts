import { html } from 'lit';
import './heart-beat-sensor-element';

export default {
  title: 'Heart Beat Sensor',
  component: 'heart-beat-sensor',
};

const Template = () => html`<heart-beat-sensor></heart-beat-sensor>`;

export const Default = Template.bind({});
