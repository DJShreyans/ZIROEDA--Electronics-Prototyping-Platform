import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './relay-element';

const meta: Meta = {
  title: 'Relay Module',
  component: 'ele-relay-module',
  parameters: {
    docs: {
      description: {
        component:
          'A 5V 1-Channel Relay Module (Songle SRD-05VDC-SL-C) with Status LEDs and Click visualization.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => html`<ele-relay-module></ele-relay-module>`,
};

export const Active: Story = {
  render: () => html`<ele-relay-module signal></ele-relay-module>`,
};
