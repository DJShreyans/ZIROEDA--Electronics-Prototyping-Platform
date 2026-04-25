import { describe, expect, it } from 'vitest';
import { Battery9VElement } from './battery-9v-element';

describe('battery-9v', () => {
  it('renders with default values', async () => {
    const el = new Battery9VElement();
    expect(el.voltage).to.equal(9.0);
    expect(el.pinInfo.length).to.equal(2);
    expect(el.pinInfo[0].name).to.equal('+');
    expect(el.pinInfo[1].name).to.equal('-');
  });

  it('has correct pin coordinates', async () => {
    const el = new Battery9VElement();
    const positivePin = el.pinInfo.find((p) => p.name === '+');
    const negativePin = el.pinInfo.find((p) => p.name === '-');

    expect(positivePin).to.exist;
    expect(negativePin).to.exist;

    expect(positivePin?.x).to.equal(0);
    expect(positivePin?.y).to.equal(45);

    expect(negativePin?.x).to.equal(0);
    expect(negativePin?.y).to.equal(15);
  });
});
