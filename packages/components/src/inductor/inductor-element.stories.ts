import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './inductor-element';

interface InductorArgs {
  inductance: string;
}

const meta = {
  title: 'Components/Inductor',
  component: 'ele-inductor',
  argTypes: {
    inductance: { control: 'text' },
  },
  args: {
    inductance: '100uH',
  },
  render: (args: InductorArgs) =>
    html`<ele-inductor .inductance=${args.inductance}></ele-inductor>`,
} satisfies Meta<InductorArgs>;

export default meta;
type Story = StoryObj<InductorArgs>;

export const Default: Story = {
  args: {
    inductance: '100uH',
  },
};

export const LargeValue: Story = {
  args: {
    inductance: '1mH',
  },
};
