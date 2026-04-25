import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import { ElementPin, GND, VCC } from '../pin';

/**
 * 74HC165 - 8-bit Parallel-In/Serial-Out Shift Register
 * DIP-16 Package
 * 
 * Pin Configuration:
 * 1 - SH/LD (Shift/Load)
 * 2 - CLK (Clock)
 * 3 - E (Parallel Input E)
 * 4 - F (Parallel Input F)
 * 5 - G (Parallel Input G)
 * 6 - H (Parallel Input H)
 * 7 - QH' (Complementary Serial Output)
 * 8 - GND
 * 9 - QH (Serial Output)
 * 10 - SER (Serial Input)
 * 11 - A (Parallel Input A)
 * 12 - B (Parallel Input B)
 * 13 - C (Parallel Input C)
 * 14 - D (Parallel Input D)
 * 15 - CLK INH (Clock Inhibit)
 * 16 - VCC
 */
@customElement('ele-74hc165')
export class HC74165Element extends LitElement {
  readonly pinInfo: ElementPin[] = [
    // Bottom row (pins 1-8, left to right)
    { name: 'SH/LD', x: 8, y: 38, number: 1, signals: [] },
    { name: 'CLK', x: 17.6, y: 38, number: 2, signals: [] },
    { name: 'E', x: 27.2, y: 38, number: 3, signals: [] },
    { name: 'F', x: 36.8, y: 38, number: 4, signals: [] },
    { name: 'G', x: 46.4, y: 38, number: 5, signals: [] },
    { name: 'H', x: 56.0, y: 38, number: 6, signals: [] },
    { name: 'QH_N', x: 65.6, y: 38, number: 7, signals: [] },
    { name: 'GND', x: 75.2, y: 38, number: 8, signals: [GND()] },
    // Top row (pins 16-9, left to right)
    { name: 'VCC', x: 8, y: 0, number: 16, signals: [VCC()] },
    { name: 'CLK_INH', x: 17.6, y: 0, number: 15, signals: [] },
    { name: 'D', x: 27.2, y: 0, number: 14, signals: [] },
    { name: 'C', x: 36.8, y: 0, number: 13, signals: [] },
    { name: 'B', x: 46.4, y: 0, number: 12, signals: [] },
    { name: 'A', x: 56.0, y: 0, number: 11, signals: [] },
    { name: 'SER', x: 65.6, y: 0, number: 10, signals: [] },
    { name: 'QH', x: 75.2, y: 0, number: 9, signals: [] },
  ];

  render() {
    return html`
      <svg
        width="22mm"
        height="10mm"
        version="1.1"
        viewBox="0 0 22 10"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- Body (Main DIP body 7.6mm wide approx, length ~20mm) -->
        <rect x="0.5" y="1.2" width="21" height="7.6" rx="0.5" fill="#111" />

        <!-- Notch -->
        <circle cx="1" cy="5" r="1.5" fill="#222" />

        <!-- Dot for Pin 1 -->
        <circle cx="2.5" cy="7.5" r="0.6" fill="#444" />

        <!-- Text -->
        <text
          x="11"
          y="4"
          font-family="monospace"
          font-size="1.8"
          fill="#aaa"
          text-anchor="middle"
          dominant-baseline="middle"
        >
          74HC
        </text>
        <text
          x="11"
          y="6.5"
          font-family="monospace"
          font-size="1.8"
          fill="#aaa"
          text-anchor="middle"
          dominant-baseline="middle"
        >
          165
        </text>

        <!-- Pins (Visual representation of DIP-16 package, 2.54mm pitch) -->
        <!-- Start x ~2.1mm, step 2.54mm -->
        <g fill="#ccc">
          <!-- Top Row -->
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(0,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(2.54,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(5.08,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(7.62,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(10.16,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(12.7,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(15.24,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(17.78,0)" />

          <!-- Bottom Row -->
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(0,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(2.54,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(5.08,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(7.62,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(10.16,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(12.7,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(15.24,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(17.78,0)" />
        </g>
      </svg>
    `;
  }
}
