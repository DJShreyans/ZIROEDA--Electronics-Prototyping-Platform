import { describe, it } from 'vitest';
import { L298NMotorDriverElement } from './l298n-motor-driver-element';
import { renderToPng, savePng } from '../utils/test-utils';

describe('L298NMotorDriverElement', () => {
  it('should render to svg', async () => {
    const pngData = await renderToPng(new L298NMotorDriverElement());
    await savePng('l298n-motor-driver', pngData);
  });
});
