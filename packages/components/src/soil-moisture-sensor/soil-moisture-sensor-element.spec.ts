import { describe, expect, it } from 'vitest';
import { SoilMoistureSensorElement } from './soil-moisture-sensor-element';

describe('soil-moisture-sensor', () => {
  it('renders with default values', async () => {
    const el = new SoilMoistureSensorElement();
    expect(el.pinInfo.length).to.equal(3);
    expect(el.pinInfo[0].name).to.equal('VCC');
    expect(el.pinInfo[1].name).to.equal('GND');
    expect(el.pinInfo[2].name).to.equal('SIG');
  });
});
