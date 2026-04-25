import { html } from 'lit';
import './mpu6050-element';

export default {
  title: 'MPU6050',
  component: 'ele-mpu6050',
  argTypes: {
    led1: { control: { type: 'boolean' } },
  },
  args: {
    led1: false,
  },
};

const Template = ({ led1 }) => html` <ele-mpu6050 .led1=${led1}></ele-mpu6050>`;

export const Default = Template.bind({});
