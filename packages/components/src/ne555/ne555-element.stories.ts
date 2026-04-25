import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './ne555-element';

const meta: Meta = {
  title: 'NE555 Timer',
  component: 'ele-ne555',
  parameters: {
    docs: {
      description: {
        component: 'NE555 Precision Timer (DIP-8 Package).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => html`<ele-ne555></ele-ne555>`,
};
