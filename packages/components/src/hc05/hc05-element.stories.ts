import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './hc05-element';

const meta: Meta = {
  title: 'HC-05 Bluetooth',
  component: 'ele-hc05',
  parameters: {
    docs: {
      description: {
        component:
          'HC-05 Bluetooth Module (Master/Slave). Click to toggle connection state (simulated LED pattern).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => html`<ele-hc05></ele-hc05>`,
};

export const Connected: Story = {
  render: () => html`<ele-hc05 connected></ele-hc05>`,
};
