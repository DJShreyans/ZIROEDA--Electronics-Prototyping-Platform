import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './74hc165-element';

const meta: Meta = {
    title: '74HC165 Shift Register',
    component: 'ele-74hc165',
    parameters: {
        docs: {
            description: {
                component: '74HC165 8-bit Parallel-In/Serial-Out Shift Register (DIP-16 Package). Used for expanding input pins on microcontrollers.',
            },
        },
    },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => html`<ele-74hc165></ele-74hc165>`,
};

export const WithLabel: Story = {
    render: () => html`
    <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
      <ele-74hc165></ele-74hc165>
      <span style="font-family: monospace; font-size: 12px; color: #666;">74HC165 - Shift Register</span>
    </div>
  `,
};
