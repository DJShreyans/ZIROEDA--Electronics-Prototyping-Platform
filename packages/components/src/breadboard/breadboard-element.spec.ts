import { describe, it } from 'vitest';
import { BreadboardElement } from './breadboard-element';
import { renderToPng, savePng } from '../utils/test-utils';

describe('BreadboardElement', () => {
  it('should render full breadboard', async () => {
    const element = new BreadboardElement();
    element.type = 'full';
    const pngData = await renderToPng(element);
    await savePng('breadboard-full', pngData);
  });

  it('should render half breadboard', async () => {
    const element = new BreadboardElement();
    element.type = 'half';
    const pngData = await renderToPng(element);
    await savePng('breadboard-half', pngData);
  });

  it('should render mini breadboard', async () => {
    const element = new BreadboardElement();
    element.type = 'mini';
    const pngData = await renderToPng(element);
    await savePng('breadboard-mini', pngData);
  });
});
