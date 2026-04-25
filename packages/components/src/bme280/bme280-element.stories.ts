import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './bme280-element';
import { BME280Element } from './bme280-element';

const meta: Meta<BME280Element> = {
  title: 'BME280',
  component: 'ele-bme280',
  argTypes: {
    temperature: { control: 'number', defaultValue: 25 },
    humidity: { control: { type: 'range', min: 0, max: 100 }, defaultValue: 50 },
    pressure: { control: 'number', defaultValue: 1013 },
  },
  parameters: {
    docs: {
      description: {
        component: 'A BME280/BMP280 Barometric Pressure Sensor (Purple Module)',
      },
    },
  },
};

export default meta;
type Story = StoryObj<BME280Element>;

export const Default: Story = {
  render: (args) => html`
    <ele-bme280
      .temperature=${args.temperature}
      .humidity=${args.humidity}
      .pressure=${args.pressure}
    ></ele-bme280>
  `,
};
