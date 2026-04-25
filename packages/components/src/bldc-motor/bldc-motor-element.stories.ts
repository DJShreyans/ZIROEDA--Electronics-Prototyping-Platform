import { html } from 'lit';
import './bldc-motor-element';

export default {
  title: 'Motors/BLDC Motor',
  component: 'bldc-motor',
};

const Template = () => html`<bldc-motor></bldc-motor>`;

export const Default = Template.bind({});
