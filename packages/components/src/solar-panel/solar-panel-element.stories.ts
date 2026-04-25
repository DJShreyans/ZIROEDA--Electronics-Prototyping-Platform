import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import './solar-panel-element';
import { SolarPanelElement } from './solar-panel-element';

const meta: Meta<SolarPanelElement> = {
  title: 'Solar Panel',
  component: 'ele-solar-panel',
  argTypes: {
    peakVoltage: { control: 'number', defaultValue: 5 },
    peakCurrent: { control: 'number', defaultValue: 100 },
    lightLevel: { control: { type: 'range', min: 0, max: 1, step: 0.1 }, defaultValue: 1.0 },
  },
  parameters: {
    docs: {
      description: {
        component: 'Photovoltaic Solar Panel Module. Output depends on simulated light level.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<SolarPanelElement>;

export const Default: Story = {
  render: (args) => html`
    <ele-solar-panel
      .peakVoltage=${args.peakVoltage}
      .peakCurrent=${args.peakCurrent}
      .lightLevel=${args.lightLevel}
    ></ele-solar-panel>
  `,
};
