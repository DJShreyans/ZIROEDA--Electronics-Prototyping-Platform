import { html, LitElement, svg } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin, GND, VCC } from '../pin';

@customElement('ir-obstacle-sensor')
export class IrObstacleSensorElement extends LitElement {
  @property() ledPower = true;
  @property() ledSignal = false;
  @property({ type: Number }) threshold = 0.5;

  readonly pinInfo: ElementPin[] = [
    { name: 'OUT', y: 17, x: 165, number: 1, signals: [] },
    { name: 'GND', y: 28, x: 165, number: 2, signals: [GND()] },
    { name: 'VCC', y: 39, x: 165, number: 3, signals: [VCC()] },
  ];

  render() {
    const { ledPower, ledSignal, threshold } = this;
    const knobRotation = (threshold - 0.5) * 270; // Rotate +/- 135 degrees

    return html`
      <svg
        width="45mm"
        height="15mm"
        version="1.1"
        viewBox="0 0 180 60"
        xmlns="http://www.w3.org/2000/svg"
        xmlns:xlink="http://www.w3.org/1999/xlink"
      >
        <defs>
          <filter id="ledFilter" x="-0.8" y="-0.8" height="5.2" width="5.8">
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>

        <!-- PCB Board -->
        <rect x="20" y="0" width="140" height="60" rx="2" ry="2" fill="#0044cc" />

        <!-- IR Emitter (Black) - Top Left -->
        <g transform="translate(0, 5)">
          <!-- Legs -->
          <rect x="22" y="5" width="10" height="2" fill="#d0d0d0" />
          <rect x="22" y="13" width="10" height="2" fill="#d0d0d0" />
          <!-- LED Body -->
          <path
            d="M 22 1 L 6 1 C 2 1 0 5 0 10 C 0 15 2 19 6 19 L 22 19 Z"
            fill="#111111"
            opacity="0.9"
          />
          <!-- Highlight -->
          <path
            d="M 2 10 Q 2 5 8 3 L 20 3"
            stroke="#333333"
            stroke-width="1"
            fill="none"
            opacity="0.5"
          />
          <!-- Internal Structure -->
          <rect x="8" y="6" width="6" height="8" fill="#000000" opacity="0.8" />
          <rect x="10" y="6" width="2" height="8" fill="#333333" />
        </g>

        <!-- IR Receiver (Clear) - Bottom Left -->
        <g transform="translate(0, 35)">
          <!-- Legs -->
          <rect x="22" y="5" width="10" height="2" fill="#d0d0d0" />
          <rect x="22" y="13" width="10" height="2" fill="#d0d0d0" />
          <!-- LED Body -->
          <path
            d="M 22 1 L 6 1 C 2 1 0 5 0 10 C 0 15 2 19 6 19 L 22 19 Z"
            fill="#eeeeee"
            opacity="0.4"
            stroke="#cccccc"
            stroke-width="0.5"
          />
          <!-- Highlight -->
          <path
            d="M 2 10 Q 2 5 8 3 L 20 3"
            stroke="#ffffff"
            stroke-width="1"
            fill="none"
            opacity="0.8"
          />
          <!-- Internal Structure -->
          <path d="M 8 5 L 8 15 L 14 15 L 14 5 Z" fill="#888888" opacity="0.6" />
          <rect x="10" y="5" width="2" height="10" fill="#666666" opacity="0.8" />
        </g>

        <!-- Column of 4 SMDs -->
        <g transform="translate(35, 5)">
          <!-- Capacitor 1 -->
          <rect
            x="0"
            y="0"
            width="8"
            height="5"
            rx="1"
            fill="#b08d55"
            stroke="#8a6d3b"
            stroke-width="0.5"
          />
          <rect x="0" y="0" width="1.5" height="5" rx="0.5" fill="#e0e0e0" />
          <rect x="6.5" y="0" width="1.5" height="5" rx="0.5" fill="#e0e0e0" />

          <!-- Capacitor 2 -->
          <rect
            x="0"
            y="13"
            width="8"
            height="5"
            rx="1"
            fill="#b08d55"
            stroke="#8a6d3b"
            stroke-width="0.5"
          />
          <rect x="0" y="13" width="1.5" height="5" rx="0.5" fill="#e0e0e0" />
          <rect x="6.5" y="13" width="1.5" height="5" rx="0.5" fill="#e0e0e0" />

          <!-- Resistor 103 -->
          <rect x="0" y="26" width="8" height="5" rx="0.5" fill="#111111" />
          <text x="1" y="30" font-family="sans-serif" font-size="2.5" fill="#cccccc"></text>
          <rect x="0" y="26" width="1" height="5" fill="#cccccc" />
          <rect x="7" y="26" width="1" height="5" fill="#cccccc" />

          <!-- Resistor 103 -->
          <rect x="0" y="39" width="8" height="5" rx="0.5" fill="#111111" />
          <text x="1" y="43" font-family="sans-serif" font-size="2.5" fill="#cccccc"></text>
          <rect x="0" y="39" width="1" height="5" fill="#cccccc" />
          <rect x="7" y="39" width="1" height="5" fill="#cccccc" />
        </g>

        <!-- Potentiometer (Top Middle) -->
        <g transform="translate(50, 5)">
          <rect
            x="0"
            y="0"
            width="25"
            height="25"
            fill="#3366cc"
            stroke="#224488"
            stroke-width="0.5"
          />
          <g transform="rotate(${knobRotation}, 12.5, 12.5)">
            <circle cx="12.5" cy="12.5" r="9" fill="#d0d0d0" stroke="#999999" stroke-width="0.5" />
            <path
              d="M 12.5 3.5 L 12.5 21.5 M 3.5 12.5 L 21.5 12.5"
              stroke="#333333"
              stroke-width="2"
            />
          </g>
        </g>

        <!-- LM393 Chip (Bottom Middle) -->
        <g transform="translate(50, 35)">
          <rect x="0" y="0" width="20" height="15" rx="1" fill="#222222" />
          <circle cx="3" cy="3" r="1.5" fill="#444444" />
          <text
            x="4"
            y="11"
            font-family="sans-serif"
            font-size="3.5"
            fill="#999999"
            font-weight="bold"
          >
            LM393
          </text>
          <!-- Legs -->
          <g fill="#cccccc">
            <rect x="-2" y="1" width="2" height="2" />
            <rect x="-2" y="4.5" width="2" height="2" />
            <rect x="-2" y="8" width="2" height="2" />
            <rect x="-2" y="11.5" width="2" height="2" />
            <rect x="20" y="1" width="2" height="2" />
            <rect x="20" y="4.5" width="2" height="2" />
            <rect x="20" y="8" width="2" height="2" />
            <rect x="20" y="11.5" width="2" height="2" />
          </g>
        </g>

        <!-- Mounting Hole (Center Right) -->
        <circle cx="95" cy="30" r="7" fill="#ffffff" />
        <circle cx="95" cy="30" r="5" fill="#0044cc" />

        <!-- LEDs (Right of Hole) -->
        <!-- Power LED (Top) -->
        <g transform="translate(110, 10)">
          <!-- White Casing -->
          <rect
            x="0"
            y="0"
            width="12"
            height="7"
            rx="1"
            fill="#eeeeee"
            stroke="#cccccc"
            stroke-width="0.5"
          />
          <!-- LED Die -->
          <rect
            x="3"
            y="1.5"
            width="6"
            height="4"
            rx="0.5"
            fill="${ledPower ? '#ff3333' : '#660000'}"
          />
          <!-- Glow -->
          ${ledPower
            ? svg`<circle cx="6" cy="3.5" r="5" fill="#ff3333" filter="url(#ledFilter)" opacity="0.6" />`
            : ''}
          <text x="14" y="5" font-family="sans-serif" font-size="3" fill="#ffffff">PWR</text>
        </g>

        <!-- Status LED (Bottom) -->
        <g transform="translate(110, 45)">
          <!-- White Casing -->
          <rect
            x="0"
            y="0"
            width="12"
            height="7"
            rx="1"
            fill="#eeeeee"
            stroke="#cccccc"
            stroke-width="0.5"
          />
          <!-- LED Die -->
          <rect
            x="3"
            y="1.5"
            width="6"
            height="4"
            rx="0.5"
            fill="${ledSignal ? '#33ff33' : '#004400'}"
          />
          <!-- Glow -->
          ${ledSignal
            ? svg`<circle cx="6" cy="3.5" r="5" fill="#33ff33" filter="url(#ledFilter)" opacity="0.6" />`
            : ''}
          <text x="14" y="5" font-family="sans-serif" font-size="3" fill="#ffffff">OUT</text>
        </g>

        <!-- Header Pins (Far Right) -->
        <g transform="translate(145, 15)">
          <rect x="0" y="0" width="15" height="30" fill="#111111" />
          <rect x="5" y="2" width="20" height="4" fill="#gold" />
          <!-- Pin 1 -->
          <rect x="5" y="13" width="20" height="4" fill="#gold" />
          <!-- Pin 2 -->
          <rect x="5" y="24" width="20" height="4" fill="#gold" />
          <!-- Pin 3 -->
        </g>

        <!-- Pin Labels -->
        <text
          x="140"
          y="19"
          font-family="sans-serif"
          font-size="4"
          fill="#ffffff"
          text-anchor="end"
        >
          OUT
        </text>
        <text
          x="140"
          y="30"
          font-family="sans-serif"
          font-size="4"
          fill="#ffffff"
          text-anchor="end"
        >
          GND
        </text>
        <text
          x="140"
          y="41"
          font-family="sans-serif"
          font-size="4"
          fill="#ffffff"
          text-anchor="end"
        >
          VCC
        </text>

        <!-- Board Label -->
        <text
          x="140"
          y="8"
          font-family="sans-serif"
          font-size="5"
          fill="#ffffff"
          text-anchor="end"
          font-weight="bold"
        >
          FC-51
        </text>
      </svg>
    `;
  }
}
