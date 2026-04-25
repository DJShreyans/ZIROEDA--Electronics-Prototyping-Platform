import { describe, expect, it } from 'vitest';
import { GearMotorElement } from './gear-motor-element';

describe('gear-motor', () => {
  it('renders with default values', async () => {
    const el = new GearMotorElement();
    expect(el.pinInfo.length).to.equal(2);
    expect(el.pinInfo[0].name).to.equal('+');
    expect(el.pinInfo[1].name).to.equal('-');
    expect(el.running).to.equal(false);
    expect(el.direction).to.equal('forward');
  });

  it('can set running property', async () => {
    const el = new GearMotorElement();
    el.running = true;
    expect(el.running).to.equal(true);
  });

  it('can set direction property', async () => {
    const el = new GearMotorElement();
    el.direction = 'backward';
    expect(el.direction).to.equal('backward');
  });

  it('can set rpm property', async () => {
    const el = new GearMotorElement();
    el.rpm = 60;
    expect(el.rpm).to.equal(60);
  });
});
