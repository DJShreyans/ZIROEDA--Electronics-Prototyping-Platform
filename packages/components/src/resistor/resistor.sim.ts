/**
 * @file resistor/resistor.sim.ts
 * @description
 * Resistor Simulation - defines electrical behavior for resistor components.
 * 
 * A resistor is the simplest passive component:
 * - Obeys Ohm's law: V = IR
 * - Has two terminals (passive)
 * - No polarity (can be connected either way)
 */

import {
    ComponentSimulation,
    ComponentInstance,
    ComponentStamp,
    ICircuitGraph
} from '../simulation/types';

/**
 * Parse resistance value from various formats
 * Supports: "1000", "1k", "1kΩ", "1K", "4.7k", "1M", "220"
 */
function parseResistance(value: string | number | undefined): number {
    if (typeof value === 'number') return value;
    if (!value) return 1000; // Default 1kΩ

    const str = String(value).trim().replace(/[Ωohm\s]/gi, '');
    const match = str.match(/^([\d.]+)([kKmM]?)$/);

    if (!match) {
        const num = parseFloat(str);
        return isNaN(num) ? 1000 : num;
    }

    const num = parseFloat(match[1]);
    const suffix = match[2].toLowerCase();

    if (isNaN(num)) return 1000;

    switch (suffix) {
        case 'k': return num * 1000;
        case 'm': return num * 1000000;
        default: return num;
    }
}

/**
 * Resistor Component Simulation
 * 
 * Models a simple linear resistor.
 * The MNA solver uses conductance (1/R) in the matrix.
 */
export const ResistorSimulation: ComponentSimulation = {
    type: 'passive',

    pins: {
        '1': { name: 'Terminal 1', role: 'passive', description: 'First terminal' },
        '2': { name: 'Terminal 2', role: 'passive', description: 'Second terminal' }
    },

    defaultAttrs: {
        value: '1k',  // 1kΩ default
        tolerance: 5, // 5% tolerance
        power: 0.25   // 1/4W rating
    },

    getStamps(
        component: ComponentInstance,
        graph: ICircuitGraph
    ): ComponentStamp[] {
        const net1 = graph.getNetForPin(component.id, '1');
        const net2 = graph.getNetForPin(component.id, '2');

        const normalizedNet1 = graph.normalizeNet(net1);
        const normalizedNet2 = graph.normalizeNet(net2);

        // Parse resistance from multiple possible sources
        const resistance = parseResistance(
            component.attrs?.value ||
            component.attrs?.resistance ||
            component.attrs?.label ||
            '1k'
        );

        return [{
            type: 'resistor',
            id: component.id,
            node1: normalizedNet1,
            node2: normalizedNet2,
            value: resistance
        }];
    }
};

// Also export as default
export default ResistorSimulation;
