import { html } from 'lit';
import { action } from 'storybook/actions';
import './slide-switch-element';

export default {
  title: 'Slide Switch',
  component: 'slide-switch',
};

export const SlideSwitch = () => html`<slide-switch @input=${action('input')}></slide-switch>`;
