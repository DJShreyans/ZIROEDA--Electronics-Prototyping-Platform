import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin } from '../pin';

@customElement('ele-rain-sensor')
export class RainSensorElement extends LitElement {
  @property({ type: Number }) waterLevel = 0;

  readonly pinInfo: ElementPin[] = [
    { name: 'P1', x: 7, y: 46, number: 1, signals: [] },
    { name: 'P2', x: 7, y: 54, number: 2, signals: [] },
  ];

  @property({ type: Boolean }) isDragging = false;

  private onPointerDown(e: PointerEvent) {
    this.isDragging = true;
    this.updateLevelFromEvent(e);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    e.stopPropagation();
  }

  private onPointerMove(e: PointerEvent) {
    if (this.isDragging) {
      this.updateLevelFromEvent(e);
    }
  }

  private onPointerUp(e: PointerEvent) {
    this.isDragging = false;
    (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  private updateLevelFromEvent(e: PointerEvent) {
    const svg = this.shadowRoot?.querySelector('svg');
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const scaleX = 220 / rect.width; // Viewbox width is 220
    const svgX = x * scaleX;

    const minX = 20;
    const maxX = 200;
    const rawValue = (svgX - minX) / (maxX - minX);
    this.waterLevel = Math.max(0, Math.min(1, rawValue));
  }

  render() {
    const { waterLevel } = this;
    const sliderMinX = 20;
    const sliderMaxX = 200;
    const sliderX = sliderMinX + (sliderMaxX - sliderMinX) * waterLevel;

    return html`
      <svg
        width="55mm"
        height="40mm"
        version="1.1"
        viewBox="0 0 220 160"
        xmlns="http://www.w3.org/2000/svg"
        style="touch-action: none;"
      >
        <defs>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
            <feOffset dx="2" dy="2" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.5" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- YL-83 Board -->
        <g transform="translate(10, 10)">
          <!-- Black PCB -->
          <rect
            x="15"
            y="0"
            width="190"
            height="130"
            rx="8"
            fill="#111"
            stroke="#333"
            stroke-width="1"
          />

          <!-- Mounting Holes -->
          <circle cx="25" cy="10" r="5" fill="#d4af37" stroke="#b8860b" stroke-width="1" />
          <circle cx="25" cy="10" r="3" fill="#111" />

          <circle cx="195" cy="10" r="5" fill="#d4af37" stroke="#b8860b" stroke-width="1" />
          <circle cx="195" cy="10" r="3" fill="#111" />

          <circle cx="25" cy="120" r="5" fill="#d4af37" stroke="#b8860b" stroke-width="1" />
          <circle cx="25" cy="120" r="3" fill="#111" />

          <circle cx="195" cy="120" r="5" fill="#d4af37" stroke="#b8860b" stroke-width="1" />
          <circle cx="195" cy="120" r="3" fill="#111" />

          <!-- Connector (Left Side) -->
          <rect x="0" y="30" width="15" height="30" fill="#222" />
          <rect x="-5" y="36" width="15" height="4" fill="#ccc" />
          <!-- Pin 1 -->
          <rect x="-5" y="44" width="15" height="4" fill="#ccc" />
          <!-- Pin 2 -->

          <!-- Tracks (Nickel Pattern) -->
          <g transform="translate(45, 15)">
            <rect
              x="0"
              y="0"
              width="130"
              height="100"
              fill="none"
              stroke="#e0e0e0"
              stroke-width="1"
              stroke-opacity="0.2"
            />

            <!-- Interdigitated lines -->
            ${Array.from({ length: 10 }).map(
              (_, i) => html`
                <!-- Top Comb -->
                <path
                  d="M${i * 12},0 L${i * 12},85"
                  stroke="#e0e0e0"
                  stroke-width="4"
                  stroke-linecap="round"
                />
                <!-- Bottom Comb -->
                <path
                  d="M${i * 12 + 6},15 L${i * 12 + 6},100"
                  stroke="#e0e0e0"
                  stroke-width="4"
                  stroke-linecap="round"
                />
              `,
            )}
          </g>

          <!-- Text -->
          <text
            transform="rotate(-90)"
            x="-90"
            y="38"
            font-family="Arial"
            font-size="8"
            fill="white"
            font-weight="bold"
          >
            YL-83
          </text>
          <text
            transform="rotate(-90)"
            x="-90"
            y="30"
            font-family="Arial"
            font-size="6"
            fill="white"
          >
            RAIN SENSOR
          </text>

          <!-- Water Overlay -->
          <rect
            x="40"
            y="10"
            width="140"
            height="110"
            fill="#0066cc"
            opacity="${waterLevel * 0.5}"
            rx="5"
          />
          ${waterLevel > 0.3
            ? html`<circle cx="80" cy="50" r="8" fill="#0066cc" opacity="0.6" />`
            : ''}
          ${waterLevel > 0.6
            ? html`<circle cx="140" cy="80" r="12" fill="#0066cc" opacity="0.6" />`
            : ''}
          ${waterLevel > 0.8
            ? html`<circle cx="100" cy="100" r="15" fill="#0066cc" opacity="0.6" />`
            : ''}
        </g>

        <!-- Control Slider -->
        <g
          transform="translate(0, 140)"
          style="cursor: pointer"
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerUp}
        >
          <rect x="20" y="5" width="180" height="10" rx="5" fill="#333" stroke="#555" />
          <g transform="translate(${sliderX}, 10)" filter="url(#shadow)">
            <circle cx="0" cy="0" r="8" fill="#2196F3" stroke="#fff" stroke-width="2" />
          </g>
        </g>
      </svg>
    `;
  }
}
