import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import { ElementPin, GND, VCC } from '../pin';

/**
 * 74HC555 - CMOS Timer IC
 * DIP-8 Package (pin-compatible with NE555)
 * 
 * Pin Configuration:
 * 1 - GND (Ground)
 * 2 - TRIG (Trigger)
 * 3 - OUT (Output)
 * 4 - RESET (Reset)
 * 5 - CTRL (Control Voltage)
 * 6 - THR (Threshold)
 * 7 - DIS (Discharge)
 * 8 - VCC (Supply Voltage)
 * 
 * The 74HC555 is the CMOS version of the 555 timer,
 * featuring lower power consumption and higher frequency operation.
 */
@customElement('ele-74hc555')
export class HC74555Element extends LitElement {
  readonly pinInfo: ElementPin[] = [
    // Bottom row (pins 1-4, left to right)
    { name: 'GND', x: 8, y: 38, number: 1, signals: [GND()] },
    { name: 'TRIG', x: 17.6, y: 38, number: 2, signals: [] },
    { name: 'OUT', x: 27.2, y: 38, number: 3, signals: [] },
    { name: 'RESET', x: 36.8, y: 38, number: 4, signals: [] },
    // Top row (pins 8-5, left to right)
    { name: 'VCC', x: 8, y: 0, number: 8, signals: [VCC()] },
    { name: 'DIS', x: 17.6, y: 0, number: 7, signals: [] },
    { name: 'THR', x: 27.2, y: 0, number: 6, signals: [] },
    { name: 'CTRL', x: 36.8, y: 0, number: 5, signals: [] },
  ];

  render() {
    return html`
      <svg
        width="12mm"
        height="10mm"
        version="1.1"
        viewBox="0 0 12 10"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- Body (DIP-8 approx 10mm x 7.6mm) -->
        <rect x="0.5" y="1.2" width="11" height="7.6" rx="0.5" fill="#111" />

        <!-- Notch -->
        <circle cx="1" cy="5" r="1.5" fill="#222" />

        <!-- Dot for Pin 1 -->
        <circle cx="2.5" cy="7.5" r="0.6" fill="#444" />

        <!-- Text -->
        <text
          x="6"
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
          x="6"
          y="6.5"
          font-family="monospace"
          font-size="1.8"
          fill="#aaa"
          text-anchor="middle"
          dominant-baseline="middle"
        >
          555
        </text>

        <!-- Pins (Visual representation of DIP-8 package) -->
        <g fill="#ccc">
          <!-- Top Row (Pins 8, 7, 6, 5) -->
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(0,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(2.54,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(5.08,0)" />
          <rect x="1.8" y="0" width="0.6" height="1.5" transform="translate(7.62,0)" />

          <!-- Bottom Row (Pins 1, 2, 3, 4) -->
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(0,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(2.54,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(5.08,0)" />
          <rect x="1.8" y="8.5" width="0.6" height="1.5" transform="translate(7.62,0)" />
        </g>
      </svg>
    `;
  }
}
