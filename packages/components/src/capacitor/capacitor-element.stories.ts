import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './capacitor-element';

interface CapacitorArgs {
  capacitance: string;
}

const meta = {
  title: 'Components/Capacitor',
  component: 'ele-capacitor',
  argTypes: {
    capacitance: { control: 'text' },
  },
  args: {
    capacitance: '10uF',
  },
  render: (args: CapacitorArgs) =>
    html`<ele-capacitor .capacitance=${args.capacitance}></ele-capacitor>`,
} satisfies Meta<CapacitorArgs>;

export default meta;
type Story = StoryObj<CapacitorArgs>;

export const Default: Story = {
  args: {
    capacitance: '10uF',
  },
};

export const LargeValue: Story = {
  args: {
    capacitance: '1000uF',
  },
};
