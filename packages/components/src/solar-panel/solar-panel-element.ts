import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin, VCC, GND } from '../pin';

@customElement('ele-solar-panel')
export class SolarPanelElement extends LitElement {
  @property({ type: Number }) peakVoltage = 5;
  @property({ type: Number }) peakCurrent = 100; // mA
  @property({ type: Number }) lightLevel = 1.0; // 0 to 1 (simulated sunlight)

  readonly pinInfo: ElementPin[] = [
    { name: '-', x: 83.16, y: 11.34, number: 1, signals: [GND()] },
    { name: '+', x: 143.64, y: 11.34, number: 2, signals: [VCC()] },
  ];

  render() {
    return html`
      <svg width="60mm" height="60mm" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="cellPattern"
            x="0"
            y="0"
            width="10"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <rect
              x="0.5"
              y="0"
              width="9"
              height="28"
              fill="#1E3A8A"
              stroke="#10255A"
              stroke-width="0.5"
            />
            <line x1="3" y1="0" x2="3" y2="28" stroke="#ffffff" stroke-width="0.1" opacity="0.3" />
            <line x1="6" y1="0" x2="6" y2="28" stroke="#ffffff" stroke-width="0.1" opacity="0.3" />
          </pattern>
        </defs>

        <!-- Main Frame -->
        <rect
          x="0"
          y="5"
          width="60"
          height="55"
          rx="2"
          fill="#222"
          stroke="#111"
          stroke-width="1"
        />

        <!-- Solar Cells Area -->
        <rect x="2" y="7" width="56" height="51" fill="#10255A" />

        <!-- Cells Top Row -->
        <rect x="3" y="8" width="54" height="24" fill="url(#cellPattern)" />

        <!-- Cells Bottom Row -->
        <rect x="3" y="33" width="54" height="24" fill="url(#cellPattern)" />

        <!-- Horizontal Divider -->
        <line x1="2" y1="32.5" x2="58" y2="32.5" stroke="#222" stroke-width="1" />

        <!-- Wires coming out top -->
        <!-- Negative (Black) -->
        <path d="M 22,3 C 22,0 20,0 20,-4" stroke="black" stroke-width="1.5" fill="none" />
        <circle cx="22" cy="3" r="1.5" fill="black" />

        <!-- Positive (Red) -->
        <path d="M 38,3 C 38,0 40,0 40,-4" stroke="#D32F2F" stroke-width="1.5" fill="none" />
        <circle cx="38" cy="3" r="1.5" fill="#D32F2F" />

        <!-- Sun Reflection / Gloss -->
        <path d="M 3,8 L 57,8 L 40,60 L 3,60 Z" fill="white" opacity="0.05" />
      </svg>
    `;
  }
}
