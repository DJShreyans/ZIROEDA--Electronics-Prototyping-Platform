import { html } from 'lit';
import { action } from 'storybook/actions';
import './franzininho-element';

export default {
  title: 'Franzininho',
  component: 'ele-franzininho',
  argTypes: {
    ledPower: { control: { type: 'boolean' } },
    led1: { control: { type: 'boolean' } },
  },
  args: {
    ledPower: true,
    led1: false,
  },
};

const Template = ({ ledPower, led1 }) =>
  html`<ele-franzininho
    .ledPower=${ledPower}
    .led1=${led1}
    @button-press=${action('button-press')}
    @button-release=${action('button-release')}
  >
  </ele-franzininho>`;

export const Default = Template.bind({});
