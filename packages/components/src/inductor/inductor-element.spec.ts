import { describe, expect, it } from 'vitest';
import { InductorElement } from './inductor-element';

describe('ele-inductor', () => {
  it('renders with default values', async () => {
    const el = new InductorElement();
    expect(el.inductance).to.equal('100uH');
    expect(el.value).to.equal('100uH');
    expect(el.pinInfo.length).to.equal(2);
    expect(el.pinInfo[0].name).to.equal('1');
    expect(el.pinInfo[1].name).to.equal('2');
  });

  it('can set inductance via value property', async () => {
    const el = new InductorElement();
    el.value = '10mH';
    expect(el.inductance).to.equal('10mH');
  });
});
