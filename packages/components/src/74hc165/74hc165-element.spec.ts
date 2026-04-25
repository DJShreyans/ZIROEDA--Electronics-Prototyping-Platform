import { expect, test } from 'vitest';
import './74hc165-element';
import { HC74165Element } from './74hc165-element';

test('HC74165Element should be defined', async () => {
    const element = document.createElement('ele-74hc165') as HC74165Element;
    expect(element).toBeInstanceOf(HC74165Element);
});

test('HC74165Element should have correct pin count', async () => {
    const element = document.createElement('ele-74hc165') as HC74165Element;
    expect(element.pinInfo.length).toBe(16);
});

test('HC74165Element should have VCC and GND pins', async () => {
    const element = document.createElement('ele-74hc165') as HC74165Element;
    const vccPin = element.pinInfo.find(pin => pin.name === 'VCC');
    const gndPin = element.pinInfo.find(pin => pin.name === 'GND');
    expect(vccPin).toBeDefined();
    expect(gndPin).toBeDefined();
    expect(vccPin?.number).toBe(16);
    expect(gndPin?.number).toBe(8);
});
