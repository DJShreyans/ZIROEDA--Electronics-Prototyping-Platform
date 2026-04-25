import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './hall-effect-element';

const meta: Meta = {
  title: 'Hall Effect Sensor',
  component: 'ele-hall-effect',
  parameters: {
    docs: {
      description: {
        component: 'A3144 Hall Effect Sensor (TO-92). Click to toggle magnetic field presence.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => html`<ele-hall-effect></ele-hall-effect>`,
};

export const Active: Story = {
  render: () => html`<ele-hall-effect mag></ele-hall-effect>`,
};
