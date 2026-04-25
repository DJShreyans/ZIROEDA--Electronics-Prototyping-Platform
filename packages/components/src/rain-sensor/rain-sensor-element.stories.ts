import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './rain-sensor-element';

const meta: Meta = {
  title: 'Rain Sensor',
  component: 'ele-rain-sensor',
  parameters: {
    docs: {
      description: {
        component:
          'A Rain Sensor module (MH-RD) with detection plate and interactive water level slider.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => html`<ele-rain-sensor></ele-rain-sensor>`,
};
