import { describe, expect, it } from 'vitest';
import { BldcMotorElement } from './bldc-motor-element';

describe('bldc-motor', () => {
  it('renders with default values', async () => {
    const el = new BldcMotorElement();
    expect(el.pinInfo.length).to.equal(3);
    expect(el.pinInfo[0].name).to.equal('A');
    expect(el.pinInfo[1].name).to.equal('B');
    expect(el.pinInfo[2].name).to.equal('C');
  });
});
