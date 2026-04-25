import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './battery-9v-element';

interface Battery9VArgs {
  voltage: number;
}

const meta = {
  title: 'Components/9V Battery',
  component: 'battery-9v',
  argTypes: {
    voltage: {
      control: { type: 'number', min: 0, max: 10, step: 0.1 },
      description: 'The voltage of the battery',
      defaultValue: 9.0,
    },
  },
  args: {
    voltage: 9.0,
  },
  render: (args: Battery9VArgs) => html`<battery-9v .voltage=${args.voltage}></battery-9v>`,
} satisfies Meta<Battery9VArgs>;

export default meta;
type Story = StoryObj<Battery9VArgs>;

export const Default: Story = {
  args: {
    voltage: 9.0,
  },
};

export const LowVoltage: Story = {
  args: {
    voltage: 6.5,
  },
};
