import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './gear-motor-element';

interface GearMotorArgs {
  running: boolean;
  direction: 'forward' | 'backward';
  rpm: number;
}

const meta = {
  title: 'Components/Gear Motor',
  component: 'gear-motor',
  argTypes: {
    running: { control: 'boolean' },
    direction: {
      control: { type: 'select' },
      options: ['forward', 'backward'],
      description: 'Direction of rotation',
      defaultValue: 'forward',
    },
    rpm: { control: { type: 'range', min: 0, max: 300, step: 10 } },
  },
  args: {
    running: false,
    direction: 'forward',
    rpm: 140,
  },
  render: (args: GearMotorArgs) =>
    html`<gear-motor
      .running=${args.running}
      .direction=${args.direction}
      .rpm=${args.rpm}
    ></gear-motor>`,
} satisfies Meta<GearMotorArgs>;

export default meta;
type Story = StoryObj<GearMotorArgs>;

export const Default: Story = {
  args: {
    running: false,
    direction: 'forward',
    rpm: 140,
  },
};

export const RunningForward: Story = {
  args: {
    running: true,
    direction: 'forward',
    rpm: 140,
  },
};

export const RunningBackward: Story = {
  args: {
    running: true,
    direction: 'backward',
    rpm: 140,
  },
};

export const HighSpeed: Story = {
  args: {
    running: true,
    direction: 'forward',
    rpm: 300,
  },
};
