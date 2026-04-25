import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './dht11-element';
import { DHT11Element } from './dht11-element';

const meta: Meta<DHT11Element> = {
  title: 'DHT11',
  component: 'ele-dht11',
  argTypes: {
    temperature: { control: 'number', defaultValue: 25 },
    humidity: { control: { type: 'range', min: 0, max: 100 }, defaultValue: 50 },
  },
  parameters: {
    docs: {
      description: {
        component: 'A DHT11 temperature and humidity sensor component (Blue)',
      },
    },
  },
};

export default meta;
type Story = StoryObj<DHT11Element>;

export const Default: Story = {
  render: (args) =>
    html`<ele-dht11 .temperature=${args.temperature} .humidity=${args.humidity}></ele-dht11>`,
};
