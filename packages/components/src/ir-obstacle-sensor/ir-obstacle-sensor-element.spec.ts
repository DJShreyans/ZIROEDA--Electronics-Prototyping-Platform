import { describe, it } from 'vitest';
import { IrObstacleSensorElement } from './ir-obstacle-sensor-element';
import { renderToPng, savePng } from '../utils/test-utils';

describe('IrObstacleSensorElement', () => {
  it('should render to svg', async () => {
    const pngData = await renderToPng(new IrObstacleSensorElement());
    await savePng('ir-obstacle-sensor', pngData);
  });
});
