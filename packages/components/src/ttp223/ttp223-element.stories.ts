// TTP223 Story
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './ttp223-element';

const meta: Meta = {
  title: 'Touch Sensor',
  component: 'ele-ttp223',
  parameters: {
    docs: {
      description: {
        component: 'TTP223 Capacitive Touch Sensor module. Click/Hold the pad to activate.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => html`<ele-ttp223></ele-ttp223>`,
};

export const Touched: Story = {
  render: () => html`<ele-ttp223 touched></ele-ttp223>`,
};
