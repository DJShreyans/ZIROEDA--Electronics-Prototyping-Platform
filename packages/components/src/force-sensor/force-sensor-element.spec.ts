import { describe, it } from 'vitest';
import { ForceSensorElement } from './force-sensor-element';
import { renderToPng, savePng } from '../utils/test-utils';

describe('ForceSensorElement', () => {
  it('should render default state', async () => {
    const element = new ForceSensorElement();
    const pngData = await renderToPng(element);
    await savePng('force-sensor', pngData);
  });
});
