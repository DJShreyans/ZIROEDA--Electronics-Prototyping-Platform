import { html, css, LitElement, svg } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('force-sensor')
export class ForceSensorElement extends LitElement {
  @property({ type: Number }) value = 0;
  @property({ type: Boolean }) interactive = false;

  readonly pinInfo: any[] = [
    { name: '1', x: 29.77, y: 190.51, number: 1, signals: [{ type: 'analog', port: 0 }] },
    { name: '2', x: 38.27, y: 190.51, number: 2, signals: [{ type: 'analog', port: 1 }] },
  ];

  static styles = css`
    :host {
      display: block;
    }
    svg {
      display: block;
      touch-action: none; /* Prevent scrolling while dragging */
    }
  `;

  private isDragging = false;

  private get headRadius() {
    return 9;
  }
  private get tailLength() {
    return 35;
  }

  render() {
    // FSR 402 Dimensions (approximate)
    const headRadius = 9;
    const tailWidth = 6.5;
    const tailLength = 35;
    const totalLength = headRadius * 2 + tailLength;

    // Generate interdigitating fingers pattern
    const fingers = [];
    const fingerCount = 10;
    const fingerSpacing = 1.2;
    const fingerWidth = 0.4;

    for (let i = 0; i < fingerCount; i++) {
      // Top fingers
      fingers.push(svg`
            <path d="M ${-6 + i * fingerSpacing} -6 L ${-6 + i * fingerSpacing} 5" stroke="#ccc" stroke-width="${fingerWidth}" />
        `);
      // Bottom fingers (interleaved)
      fingers.push(svg`
            <path d="M ${-5.4 + i * fingerSpacing} -5 L ${-5.4 + i * fingerSpacing} 6" stroke="#ccc" stroke-width="${fingerWidth}" />
        `);
    }

    // Slider calculations
    const sliderWidth = 4;
    const sliderLength = 25;
    const sliderY = 5; // Start of tail
    const handleY = sliderY + this.value * sliderLength;
    const forceValue = (this.value * 10).toFixed(2);

    return html`
      <svg
        width="18mm"
        height="${totalLength}mm"
        viewBox="-10 -10 20 ${totalLength + 10}"
        xmlns="http://www.w3.org/2000/svg"
        @pointerdown=${this.handlePointerDown}
        @pointermove=${this.handlePointerMove}
        @pointerup=${this.handlePointerUp}
        @pointerleave=${this.handlePointerUp}
      >
        <defs>
          <linearGradient id="tail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#a8d5c8" />
            <stop offset="20%" stop-color="#ccece3" />
            <stop offset="50%" stop-color="#a8d5c8" />
            <stop offset="80%" stop-color="#ccece3" />
            <stop offset="100%" stop-color="#a8d5c8" />
          </linearGradient>
          <filter id="drop-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="0.5" />
            <feOffset dx="0" dy="0.5" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- Tail -->
        <rect
          x="${-tailWidth / 2}"
          y="0"
          width="${tailWidth}"
          height="${tailLength + 9}"
          fill="url(#tail-grad)"
          opacity="0.9"
        />

        <!-- Conductive traces in tail -->
        <line
          x1="-1.5"
          y1="5"
          x2="-1.5"
          y2="${tailLength + 5}"
          stroke="#888"
          stroke-width="0.5"
          opacity="0.5"
        />
        <line
          x1="1.5"
          y1="5"
          x2="1.5"
          y2="${tailLength + 5}"
          stroke="#888"
          stroke-width="0.5"
          opacity="0.5"
        />

        <!-- Sensor Head (Black Ring) -->
        <circle cx="0" cy="0" r="9" fill="#333" />

        <!-- Active Area (Grey Grid) -->
        <circle cx="0" cy="0" r="7.5" fill="#555" />

        <!-- Interdigitating Fingers -->
        <g transform="rotate(90)">${fingers}</g>

        <!-- Slider Control (Optional) -->
        ${this.interactive
        ? svg`
        <g transform="translate(0, ${sliderY})">
            <!-- Track Background -->
            <rect x="${-sliderWidth / 2}" y="0" width="${sliderWidth}" height="${sliderLength}" rx="${sliderWidth / 2}" fill="#fff" stroke="#333" stroke-width="0.2" />
            
            <!-- Active Track (Blue) -->
            <rect x="${-sliderWidth / 2}" y="0" width="${sliderWidth}" height="${this.value * sliderLength}" rx="${sliderWidth / 2}" fill="#0099ff" />
            
            <!-- Handle -->
            <circle cx="0" cy="${this.value * sliderLength}" r="2.5" fill="#fff" stroke="#333" stroke-width="0.5" filter="url(#drop-shadow)" style="cursor: pointer;" />
            
            <!-- Label -->
            <g transform="translate(4, ${this.value * sliderLength})">
                <rect x="0" y="-3" width="14" height="6" rx="3" fill="#fff" stroke="#ddd" stroke-width="0.5" opacity="0.9" />
                <text x="7" y="1.5" font-family="Arial" font-size="2.5" fill="#000" text-anchor="middle">${forceValue}N</text>
            </g>
        </g>
        `
        : ''}

        <!-- Connector Area -->
        <g transform="translate(0, ${tailLength + 5})">
          <rect x="-3.5" y="0" width="7" height="6" fill="#ddd" />
          <!-- Pins -->
          <g transform="translate(0, 4)">
            <rect x="-2" y="0" width="1.5" height="4" fill="#888" rx="0.2" />
            <rect x="0.5" y="0" width="1.5" height="4" fill="#888" rx="0.2" />

            <!-- Holes -->
            <rect x="-1.6" y="1" width="0.7" height="0.7" fill="#333" />
            <rect x="0.9" y="1" width="0.7" height="0.7" fill="#333" />

            <rect x="-1.6" y="2.5" width="0.7" height="0.7" fill="#333" />
            <rect x="0.9" y="2.5" width="0.7" height="0.7" fill="#333" />
          </g>
        </g>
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

    // Create a point for coordinate transformation
    const point = svg.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;

    // Transform to SVG coordinates
    const svgPoint = point.matrixTransform(svg.getScreenCTM()!.inverse());

    const sliderStart = 5;
    const sliderLength = 25;

    let newValue = (svgPoint.y - sliderStart) / sliderLength;
    newValue = Math.max(0, Math.min(1, newValue));

    this.value = newValue;
    this.dispatchEvent(new CustomEvent('input', { detail: { value: this.value } }));
  }
}
