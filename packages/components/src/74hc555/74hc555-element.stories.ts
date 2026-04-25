import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './74hc555-element';

const meta: Meta = {
    title: '74HC555 CMOS Timer',
    component: 'ele-74hc555',
    parameters: {
        docs: {
            description: {
                component: '74HC555 CMOS Timer IC (DIP-8 Package). Pin-compatible with NE555 but with lower power consumption and higher frequency operation.',
            },
        },
    },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => html`<ele-74hc555></ele-74hc555>`,
};

export const WithLabel: Story = {
    render: () => html`
    <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
      <ele-74hc555></ele-74hc555>
      <span style="font-family: monospace; font-size: 12px; color: #666;">74HC555 - CMOS Timer</span>
    </div>
  `,
};
