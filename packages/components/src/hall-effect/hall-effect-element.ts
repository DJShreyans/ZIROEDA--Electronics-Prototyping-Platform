import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin, GND, VCC } from '../pin';

@customElement('ele-hall-effect')
export class HallEffectElement extends LitElement {
  @property({ type: Boolean }) mag = false; // Magnet field present?

  readonly pinInfo: ElementPin[] = [
    { name: 'VCC', x: 9.6, y: 58.59, number: 1, signals: [VCC()] },
    { name: 'GND', x: 19.2, y: 58.59, number: 2, signals: [GND()] },
    { name: 'OUT', x: 28.8, y: 58.59, number: 3, signals: [] },
  ];

  render() {
    const { mag } = this;

    return html`
      <svg
        width="10.16mm"
        height="18mm"
        version="1.1"
        viewBox="0 0 10.16 18"
        xmlns="http://www.w3.org/2000/svg"
        @click=${() => (this.mag = !this.mag)}
        style="cursor: pointer;"
      >
        <defs>
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.2" />
            <feOffset dx="0.2" dy="0.2" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- TO-92 Package (Flat side front) -->
        <path
          d="M 0.5,5 L 9.66,5 L 9.66,2 C 9.66,0 0.5,0 0.5,2 Z"
          fill="#111"
          stroke="#333"
          stroke-width="0.1"
        />
        <rect x="0.5" y="2" width="9.16" height="6" fill="#111" />

        <!-- Text -->
        <text
          x="5.08"
          y="4"
          font-family="monospace"
          font-size="1.2"
          fill="#888"
          text-anchor="middle"
        >
          A3144
        </text>
        <text x="5.08" y="6" font-family="Arial" font-size="0.8" fill="#555" text-anchor="middle">
          Click to Toggle Magnet
        </text>

        <!-- Legs -->
        <g fill="#c0c0c0" stroke="#a0a0a0" stroke-width="0.1">
          <!-- Pin 1 -->
          <rect x="2.2" y="8" width="0.7" height="7.5" />
          <!-- Pin 2 -->
          <rect x="4.7" y="8" width="0.7" height="7.5" />
          <!-- Pin 3 -->
          <rect x="7.3" y="8" width="0.7" height="7.5" />
        </g>

        <!-- Magnet Field Visualization -->
        ${mag
        ? html`
              <g transform="translate(6, -2) scale(0.05)">
                <!-- Simple Magnet Icon -->
                <rect x="0" y="0" width="30" height="60" fill="red" />
                <rect x="0" y="60" width="30" height="60" fill="blue" />
                <text
                  x="15"
                  y="40"
                  font-family="Arial"
                  font-size="20"
                  fill="white"
                  text-anchor="middle"
                  >N</text
                >
                <text
                  x="15"
                  y="100"
                  font-family="Arial"
                  font-size="20"
                  fill="white"
                  text-anchor="middle"
                  >S</text
                >
              </g>
              <!-- Field Lines -->
              <path
                d="M 1,1 Q 5,3 9,1"
                stroke="cyan"
                stroke-width="0.2"
                fill="none"
                opacity="0.6"
              />
              <path
                d="M 1,3 Q 5,5 9,3"
                stroke="cyan"
                stroke-width="0.2"
                fill="none"
                opacity="0.6"
              />
            `
        : ''}

        <!-- Labels on pins (Small) -->
        <text x="2.54" y="14" font-family="Arial" font-size="0.8" fill="#444" text-anchor="middle">
          VCC
        </text>
        <text x="5.08" y="14" font-family="Arial" font-size="0.8" fill="#444" text-anchor="middle">
          GND
        </text>
        <text x="7.62" y="14" font-family="Arial" font-size="0.8" fill="#444" text-anchor="middle">
          OUT
        </text>
      </svg>
    `;
  }
}
