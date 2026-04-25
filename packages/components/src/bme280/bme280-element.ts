import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin, GND, VCC, i2c } from '../pin';

@customElement('ele-bme280')
export class BME280Element extends LitElement {
  @property({ type: Number }) temperature = 25;
  @property({ type: Number }) humidity = 50;
  @property({ type: Number }) pressure = 1013;

  // 75 units = 2.54mm (0.1") pitch
  // Scale factor = 2.54 / 75 = 0.033866
  readonly pinInfo: ElementPin[] = [
    { name: 'VIN', x: 12.81, y: 53.76, signals: [VCC()] },
    { name: 'GND', x: 22.41, y: 53.76, signals: [GND()] },
    { name: 'SCL', x: 32.01, y: 53.76, signals: [i2c('SCL')] },
    { name: 'SDA', x: 41.62, y: 53.76, signals: [i2c('SDA')] },
  ];

  render() {
    return html`
      <svg
        width="13.55mm"
        height="16.93mm"
        viewBox="0 0 400 500"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="50"
          y="20"
          width="300"
          height="460"
          rx="15"
          fill="#4B0082"
          stroke="#310055"
          stroke-width="2"
        />

        <circle cx="115" cy="100" r="45" fill="#C0C0C0" stroke="#B8860B" stroke-width="8" />
        <circle cx="115" cy="100" r="40" fill="#FFFFFF" />

        <rect
          x="230"
          y="60"
          width="80"
          height="70"
          rx="8"
          fill="#C0C0C0"
          stroke="#808080"
          stroke-width="2"
        />
        <circle cx="285" cy="110" r="6" fill="#333333" />

        <rect x="220" y="145" width="25" height="40" rx="5" fill="#DAA520" />
        <rect x="257" y="145" width="25" height="40" rx="5" fill="#DAA520" />
        <rect x="295" y="145" width="25" height="40" rx="5" fill="#DAA520" />

        <text x="75" y="225" font-family="monospace" font-size="38" font-weight="bold" fill="white">
          BME/BMP280
        </text>

        <g
          transform="translate(100, 340) rotate(-90)"
          font-family="Arial"
          font-size="32"
          font-weight="bold"
          fill="white"
        >
          <text x="0" y="0">VIN</text>
        </g>
        <g
          transform="translate(175, 340) rotate(-90)"
          font-family="Arial"
          font-size="32"
          font-weight="bold"
          fill="white"
        >
          <text x="0" y="0">GND</text>
        </g>
        <g
          transform="translate(250, 340) rotate(-90)"
          font-family="Arial"
          font-size="32"
          font-weight="bold"
          fill="white"
        >
          <text x="0" y="0">SCL</text>
        </g>
        <g
          transform="translate(325, 340) rotate(-90)"
          font-family="Arial"
          font-size="32"
          font-weight="bold"
          fill="white"
        >
          <text x="0" y="0">SDA</text>
        </g>

        <circle cx="100" cy="420" r="28" fill="none" stroke="#DAA520" stroke-width="10" />
        <circle cx="175" cy="420" r="28" fill="none" stroke="#DAA520" stroke-width="10" />
        <circle cx="250" cy="420" r="28" fill="none" stroke="#DAA520" stroke-width="10" />
        <circle cx="325" cy="420" r="28" fill="none" stroke="#DAA520" stroke-width="10" />

        <circle cx="100" cy="420" r="20" fill="#FFFFFF" />
        <circle cx="175" cy="420" r="20" fill="#FFFFFF" />
        <circle cx="250" cy="420" r="20" fill="#FFFFFF" />
        <circle cx="325" cy="420" r="20" fill="#FFFFFF" />
      </svg>
    `;
  }
}
