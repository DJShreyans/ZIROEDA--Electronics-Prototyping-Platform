import { html, css, LitElement, svg } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('flex-sensor')
export class FlexSensorElement extends LitElement {
  @property({ type: Number }) value = 0; // 0 to 1, representing 0 to 180 degrees bend
  @property({ type: Boolean }) interactive = false;

  static styles = css`
    :host {
      display: block;
    }
    svg {
      display: block;
      touch-action: none;
    }
  `;

  readonly pinInfo: any[] = [
    { name: '1', x: 23.55, y: 294.84, number: 1, signals: [{ type: 'analog', port: 0 }] },
    { name: '2', x: 33.15, y: 294.84, number: 2, signals: [{ type: 'analog', port: 1 }] },
  ];

  private isDragging = false;

  render() {
    // Dimensions in mm
    const width = 7;
    const length = 75; // Total length of substrate
    const pinSpacing = 2.54;
    const svgWidth = 15; // Increased to accommodate slider
    const svgHeight = length + 10;

    // Centers
    const cx = svgWidth / 2; // 7.5

    // Generate segments
    const segments = [];
    const segmentCount = 25;
    const segmentHeight = 1.5;
    const gap = 0.8;
    const startY = 5;

    for (let i = 0; i < segmentCount; i++) {
      segments.push(svg`
            <rect x="${cx - width / 2 + 1}" y="${startY + i * (segmentHeight + gap)}" width="${width - 2}" height="${segmentHeight}" fill="#333" />
        `);
    }

    const bendValue = Math.round(this.value * 180);
    const sliderLength = 30;
    const sliderY = 10;

    return html`
      <svg
        width="${svgWidth}mm"
        height="${svgHeight}mm"
        viewBox="0 0 ${svgWidth} ${svgHeight}"
        xmlns="http://www.w3.org/2000/svg"
        @pointerdown=${this.handlePointerDown}
        @pointermove=${this.handlePointerMove}
        @pointerup=${this.handlePointerUp}
        @pointerleave=${this.handlePointerUp}
      >
        <defs>
          <linearGradient id="kapt-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#d48828" />
            <stop offset="30%" stop-color="#e69d35" />
            <stop offset="60%" stop-color="#d48828" />
            <stop offset="100%" stop-color="#b06c1a" />
          </linearGradient>
          <filter id="dr-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="0.5" />
            <feOffset dx="0" dy="0.5" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- Main Substrate (Kapton) -->
        <g id="substrate">
            <rect
                x="${cx - width / 2}"
                y="0"
                width="${width}"
                height="${length}"
                fill="url(#kapt-grad)"
                stroke="#b06c1a"
                stroke-width="0.1"
            />
            <!-- Top rounded cap -->
            <path
                d="M ${cx - width / 2} 0 A ${width / 2} ${width / 2} 0 0 1 ${cx + width / 2} 0"
                fill="url(#kapt-grad)"
                stroke="#b06c1a"
                stroke-width="0.1"
            />
            
            <!-- Silver Traces -->
            <rect x="${cx - width / 2 + 0.5}" y="2" width="0.4" height="${length - 5}" fill="#ccc" />
            <rect x="${cx + width / 2 - 0.9}" y="2" width="0.4" height="${length - 5}" fill="#ccc" />

            <!-- Carbon Segments -->
            ${segments}

            <!-- Connector Area -->
            <rect
                x="${cx - width / 2}"
                y="${length - 10}"
                width="${width}"
                height="10"
                fill="url(#kapt-grad)"
            />
        </g>

        <!-- Pins -->
        <g id="pins" transform="translate(${cx}, ${length})">
          <!-- Pin 1 -->
          <rect x="${-pinSpacing / 2 - 0.4}" y="0" width="0.8" height="8" fill="#aaa" />
          <rect x="${-pinSpacing / 2 - 0.6}" y="3" width="1.2" height="1.5" fill="#888" />

          <!-- Pin 2 -->
          <rect x="${pinSpacing / 2 - 0.4}" y="0" width="0.8" height="8" fill="#aaa" />
          <rect x="${pinSpacing / 2 - 0.6}" y="3" width="1.2" height="1.5" fill="#888" />
        </g>

        <!-- Slider Control -->
        ${this.interactive
        ? svg`
        <g transform="translate(${svgWidth - 3}, ${sliderY})">
            <!-- Track Background -->
            <rect x="-1" y="0" width="2" height="${sliderLength}" rx="1" fill="#fff" stroke="#333" stroke-width="0.1" />
            
            <!-- Handle -->
            <circle cx="0" cy="${sliderLength - this.value * sliderLength}" r="2" fill="#0099ff" stroke="#fff" stroke-width="0.3" filter="url(#dr-shadow)" style="cursor: pointer;" />
            
            <!-- Label -->
            <text x="-4" y="${sliderLength - this.value * sliderLength + 1}" font-family="Arial" font-size="2" fill="#333" text-anchor="end">${bendValue}°</text>
        </g>
        `
        : ''}
      </svg>
    `;
  }

  private handlePointerDown(e: PointerEvent) {
    if (!this.interactive) return;
    this.isDragging = true;
    this.updateValueFromEvent(e);
    (e.target as Element).setPointerCapture(e.pointerId);
  }

  private handlePointerMove(e: PointerEvent) {
    if (this.isDragging && this.interactive) {
      this.updateValueFromEvent(e);
    }
  }

  private handlePointerUp(e: PointerEvent) {
    this.isDragging = false;
    (e.target as Element).releasePointerCapture(e.pointerId);
  }

  private updateValueFromEvent(e: PointerEvent) {
    const svg = this.shadowRoot?.querySelector('svg');
    if (!svg) return;

    const point = svg.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;
    const svgPoint = point.matrixTransform(svg.getScreenCTM()!.inverse());

    const sliderY = 10;
    const sliderLength = 30;

    const relativeY = svgPoint.y - sliderY;
    let newValue = 1 - relativeY / sliderLength;
    newValue = Math.max(0, Math.min(1, newValue));

    this.value = newValue;
    this.dispatchEvent(new CustomEvent('input', { detail: { value: this.value } }));
  }
}
