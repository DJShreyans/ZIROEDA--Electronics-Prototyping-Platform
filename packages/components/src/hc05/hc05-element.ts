import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin, GND, VCC, usart } from '../pin';

@customElement('ele-hc05')
export class HC05Element extends LitElement {
  @property({ type: Boolean }) connected = false;

  readonly pinInfo: ElementPin[] = [
    { name: 'EN', x: 9.6, y: 148, number: 1, signals: [] },
    { name: 'VCC', x: 19.2, y: 148, number: 2, signals: [VCC()] },
    { name: 'GND', x: 28.8, y: 148, number: 3, signals: [GND()] },
    { name: 'TXD', x: 38.4, y: 148, number: 4, signals: [usart('TX')] },
    { name: 'RXD', x: 48.0, y: 148, number: 5, signals: [usart('RX')] },
    { name: 'STATE', x: 57.6, y: 148, number: 6, signals: [] },
  ];

  render() {
    const { connected } = this;

    return html`
      <svg
        width="18mm"
        height="40mm"
        version="1.1"
        viewBox="0 0 180 400"
        xmlns="http://www.w3.org/2000/svg"
        style="cursor: pointer;"
        @click=${() => (this.connected = !this.connected)}
      >
        <defs>
          <filter id="ledFilter">
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>

        <!-- Green PCB Backing -->
        <rect
          x="0"
          y="0"
          width="180"
          height="400"
          rx="5"
          fill="#2E7D32"
          stroke="#1B5E20"
          stroke-width="2"
        />

        <!-- Blue RF Module (CSR Chip) seated on top -->
        <rect
          x="10"
          y="10"
          width="160"
          height="250"
          rx="3"
          fill="#1565C0"
          stroke="#0D47A1"
          stroke-width="1"
        />

        <!-- Antenna Trace (Squiggly line at top) -->
        <path
          d="M 20,20 Q 30,10 40,20 Q 50,30 60,20 Q 70,10 80,20 Q 90,30 100,20 L 160,20"
          stroke="#d4af37"
          stroke-width="2"
          fill="none"
          opacity="0.8"
        />

        <!-- CSR Chip (Center Black Square) -->
        <rect x="60" y="100" width="60" height="60" transform="rotate(45, 90, 130)" fill="#111" />
        <text
          x="90"
          y="130"
          font-family="Arial"
          font-size="6"
          fill="#888"
          text-anchor="middle"
          transform="rotate(-45, 90, 130)"
        >
          CSR
        </text>
        <text
          x="90"
          y="138"
          font-family="Arial"
          font-size="6"
          fill="#888"
          text-anchor="middle"
          transform="rotate(-45, 90, 130)"
        >
          BC417
        </text>

        <!-- Status LED (Blue blinking if unconnected, Solid if connected) -->
        <circle cx="150" cy="240" r="5" fill="#333" />
        <circle
          cx="150"
          cy="240"
          r="3"
          fill="${connected ? '#2979FF' : '#002244'}"
          filter="url(#ledFilter)"
        >
          ${!connected
        ? html`
                <animate attributeName="opacity" values="0;1;0" dur="1s" repeatCount="indefinite" />
              `
        : ''}
        </circle>

        <!-- Base Board Components -->
        <!-- Button (EN) -->
        <rect x="140" y="300" width="20" height="20" rx="2" fill="#eee" stroke="#ccc" />
        <circle cx="150" cy="310" r="6" fill="#333" />

        <!-- Header Pins (Bottom) -->
        <g transform="translate(0, 360)">
          <g transform="translate(25.4, 0)">
            <rect x="-5" y="0" width="10" height="40" fill="#D4AF37" />
            <rect x="-5" y="0" width="10" height="5" fill="#333" />
          </g>
          <g transform="translate(50.8, 0)">
            <rect x="-5" y="0" width="10" height="40" fill="#D4AF37" />
            <rect x="-5" y="0" width="10" height="5" fill="#333" />
          </g>
          <g transform="translate(76.2, 0)">
            <rect x="-5" y="0" width="10" height="40" fill="#D4AF37" />
            <rect x="-5" y="0" width="10" height="5" fill="#333" />
          </g>
          <g transform="translate(101.6, 0)">
            <rect x="-5" y="0" width="10" height="40" fill="#D4AF37" />
            <rect x="-5" y="0" width="10" height="5" fill="#333" />
          </g>
          <g transform="translate(127.0, 0)">
            <rect x="-5" y="0" width="10" height="40" fill="#D4AF37" />
            <rect x="-5" y="0" width="10" height="5" fill="#333" />
          </g>
          <g transform="translate(152.4, 0)">
            <rect x="-5" y="0" width="10" height="40" fill="#D4AF37" />
            <rect x="-5" y="0" width="10" height="5" fill="#333" />
          </g>
        </g>

        <!-- Pin Labels -->
        <g
          font-family="Arial"
          font-size="8"
          fill="white"
          text-anchor="middle"
          transform="translate(0, 350)"
        >
          <text x="25.4" y="0">EN</text>
          <text x="50.8" y="0">VCC</text>
          <text x="76.2" y="0">GND</text>
          <text x="101.6" y="0">TXD</text>
          <text x="127.0" y="0">RXD</text>
          <text x="152.4" y="0">STATE</text>
        </g>

        <text
          x="90"
          y="280"
          font-family="Arial"
          font-size="12"
          fill="white"
          font-weight="bold"
          text-anchor="middle"
        >
          HC-05
        </text>
      </svg>
    `;
  }
}
