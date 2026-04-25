import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin, VCC, GND } from '../pin';

@customElement('ele-ttp223')
export class TTP223Element extends LitElement {
  @property({ type: Boolean }) touched = false;

  // 1 unit in SVG = 0.2mm (since 120 units = 24mm)
  // Pin spacing: 50, 60, 70 are 10 units apart => 2mm pitch (approx standard 2.54mm but visuals say 2mm relative)
  // Let's stick to the visual alignment for the pads.
  // SIG (x=50) -> 10mm
  // VCC (x=60) -> 12mm
  // GND (x=70) -> 14mm
  // Y = 120 -> 24mm
  readonly pinInfo: ElementPin[] = [
    { name: 'SIG', x: 37.8, y: 90.72, number: 1, signals: [] },
    { name: 'VCC', x: 45.36, y: 90.72, number: 2, signals: [VCC()] },
    { name: 'GND', x: 52.92, y: 90.72, number: 3, signals: [GND()] },
  ];

  render() {
    const { touched } = this;

    return html`
      <svg width="24mm" height="24mm" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <rect
          x="10"
          y="10"
          width="100"
          height="100"
          rx="5"
          fill="#005599"
          stroke="#003366"
          stroke-width="1"
        />

        <circle cx="18" cy="18" r="4" fill="white" />
        <circle cx="102" cy="18" r="4" fill="white" />
        <circle cx="18" cy="102" r="4" fill="white" />
        <circle cx="102" cy="102" r="4" fill="white" />

        <!-- Touch Area Visuals -->
        <g fill="none" stroke="white" stroke-width="1.5" opacity="0.8">
          <circle cx="60" cy="35" r="5" />
          <circle cx="60" cy="35" r="10" />
          <circle cx="60" cy="35" r="15" />
          <circle cx="60" cy="35" r="20" />
          <circle cx="60" cy="35" r="25" />
        </g>

        <!-- Touch Hitbox (Interactive Area) -->
        <circle
          cx="60"
          cy="35"
          r="28"
          fill="transparent"
          style="cursor: pointer"
          @pointerdown=${() => (this.touched = true)}
          @pointerup=${() => (this.touched = false)}
          @pointerleave=${() => (this.touched = false)}
        />

        <!-- Components -->
        <!-- Chip (Centered) -->
        <rect x="54" y="78" width="12" height="12" rx="1" fill="#222" />

        <!-- Passive (Left) -->
        <rect x="30" y="81" width="10" height="6" fill="#333" stroke="#aaa" stroke-width="0.3" />

        <!-- LED Component (Right) -->
        <rect x="80" y="81" width="10" height="6" fill="#333" stroke="#aaa" stroke-width="0.3" />

        <!-- Headers -->
        <g stroke="#999" stroke-width="3" stroke-linecap="round">
          <line x1="50" y1="105" x2="50" y2="120" />
          <line x1="60" y1="105" x2="60" y2="120" />
          <line x1="70" y1="105" x2="70" y2="120" />
        </g>

        <text x="60" y="70" font-family="Arial" font-size="8" fill="white" text-anchor="middle">
          Touch Sensor
        </text>
        <g font-family="monospace" font-size="6" fill="white" font-weight="bold">
          <text x="48" y="98" text-anchor="end">SIG</text>
          <text x="60" y="98" text-anchor="middle">VCC</text>
          <text x="72" y="98" text-anchor="start">GND</text>
        </g>

        <!-- Active LED Check (Simulated on the right component at 80,81) -->
        ${touched
        ? html`
              <circle cx="85" cy="84" r="2" fill="red" opacity="0.9" style="filter: blur(1px)" />
            `
        : ''}
      </svg>
    `;
  }
}
