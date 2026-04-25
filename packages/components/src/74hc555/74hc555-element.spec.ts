import { expect, test } from 'vitest';
import './74hc555-element';
import { HC74555Element } from './74hc555-element';

test('HC74555Element should be defined', async () => {
    const element = document.createElement('ele-74hc555') as HC74555Element;
    expect(element).toBeInstanceOf(HC74555Element);
});

test('HC74555Element should have correct pin count', async () => {
    const element = document.createElement('ele-74hc555') as HC74555Element;
    expect(element.pinInfo.length).toBe(8);
});

test('HC74555Element should have VCC and GND pins', async () => {
    const element = document.createElement('ele-74hc555') as HC74555Element;
    const vccPin = element.pinInfo.find(pin => pin.name === 'VCC');
    const gndPin = element.pinInfo.find(pin => pin.name === 'GND');
    expect(vccPin).toBeDefined();
    expect(gndPin).toBeDefined();
    expect(vccPin?.number).toBe(8);
    expect(gndPin?.number).toBe(1);
});
