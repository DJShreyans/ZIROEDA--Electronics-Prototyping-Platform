import { describe, it } from 'vitest';
import { FlexSensorElement } from './flex-sensor-element';
import { renderToPng, savePng } from '../utils/test-utils';

describe('FlexSensorElement', () => {
  it('should render default state', async () => {
    const element = new FlexSensorElement();
    const pngData = await renderToPng(element);
    await savePng('flex-sensor', pngData);
  });
});
