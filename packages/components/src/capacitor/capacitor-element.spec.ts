import { describe, expect, it } from 'vitest';
import { CapacitorElement } from './capacitor-element';

describe('ele-capacitor', () => {
  it('renders with default values', async () => {
    const el = new CapacitorElement();
    expect(el.capacitance).to.equal('10uF');
    expect(el.value).to.equal('10uF');
    expect(el.pinInfo.length).to.equal(2);
    expect(el.pinInfo[0].name).to.equal('-');
    expect(el.pinInfo[1].name).to.equal('+');
  });

  it('can set capacitance via value property', async () => {
    const el = new CapacitorElement();
    el.value = '100uF';
    expect(el.capacitance).to.equal('100uF');
  });
});
