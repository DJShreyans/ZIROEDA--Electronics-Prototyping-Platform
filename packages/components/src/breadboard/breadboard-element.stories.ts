import { html } from 'lit';
import { Meta, StoryObj } from '@storybook/web-components';
import './breadboard-element';
import { BreadboardElement } from './breadboard-element';

const meta: Meta<BreadboardElement> = {
  title: 'Components/Breadboard',
  component: 'ele-breadboard',
  argTypes: {
    type: {
      control: { type: 'select' },
      options: ['full', 'half', 'mini', 'custom'],
    },
    cols: { control: 'number' },
    powerRails: {
      control: { type: 'select' },
      options: ['full', 'none'],
    },
  },
  render: (args) =>
    html`<ele-breadboard
      .type=${args.type}
      .cols=${args.cols}
      .powerRails=${args.powerRails}
    ></ele-breadboard>`,
};

export default meta;

type Story = StoryObj<BreadboardElement>;

export const Full: Story = {
  args: {
    type: 'full',
  },
};

export const Half: Story = {
  args: {
    type: 'half',
  },
};

export const Mini: Story = {
  args: {
    type: 'mini',
  },
};

export const Custom: Story = {
  args: {
    type: 'custom',
    cols: 10,
    powerRails: 'none',
  },
};
