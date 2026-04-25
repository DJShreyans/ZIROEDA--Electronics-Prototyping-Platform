import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin, GND, VCC } from '../pin';

@customElement('ele-relay-module')
export class RelayModuleElement extends LitElement {
  @property({ type: Boolean }) signal = false;

  readonly pinInfo: ElementPin[] = [
    // Header Pins (Input side)
    { name: 'S', x: 15, y: 70, number: 1, signals: [] },
    { name: 'VCC', x: 25, y: 70, number: 2, signals: [VCC()] },
    { name: 'GND', x: 35, y: 70, number: 3, signals: [GND()] },

    // Screw Terminals (Output side) - NO, COM, NC
    { name: 'NO', x: 107, y: 22, number: 4, signals: [] },
    { name: 'COM', x: 107, y: 44, number: 5, signals: [] },
    { name: 'NC', x: 107, y: 66, number: 6, signals: [] },
  ];

  render() {
    const { signal } = this;

    // Arm coordinates based on new SVG
    const noY = 22;
    const ncY = 66;
    const armTargetY = signal ? noY : ncY;

    return html`
      <svg
        width="31.5mm"
        height="23mm"
        version="1.1"
        viewBox="0 0 120 88"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="ledFilter" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.8" />
          </filter>
        </defs>

        <rect
          x="0"
          y="0"
          width="120"
          height="88"
          rx="4"
          fill="#1a1a1a"
          stroke="#333"
          stroke-width="1"
        />

        <circle cx="6" cy="6" r="3" fill="#aaa" stroke="#888" stroke-width="0.5" />
        <circle cx="114" cy="6" r="3" fill="#aaa" stroke="#888" stroke-width="0.5" />
        <circle cx="6" cy="82" r="3" fill="#aaa" stroke="#888" stroke-width="0.5" />
        <circle cx="114" cy="82" r="3" fill="#aaa" stroke="#888" stroke-width="0.5" />

        <rect x="8" y="62" width="34" height="16" rx="1" fill="#333" />
        <circle cx="15" cy="70" r="2.5" fill="#d4af37" />
        <circle cx="25" cy="70" r="2.5" fill="#d4af37" />
        <circle cx="35" cy="70" r="2.5" fill="#d4af37" />
        <text
          x="14"
          y="58"
          font-family="Arial, sans-serif"
          font-size="6"
          fill="#ccc"
          text-anchor="middle"
        >
          S
        </text>
        <text
          x="25"
          y="58"
          font-family="Arial, sans-serif"
          font-size="6"
          fill="#ccc"
          text-anchor="middle"
        >
          +
        </text>
        <text
          x="36"
          y="58"
          font-family="Arial, sans-serif"
          font-size="6"
          fill="#ccc"
          text-anchor="middle"
        >
          -
        </text>

        <rect
          x="48"
          y="15"
          width="40"
          height="52"
          rx="2"
          fill="#0066CC"
          stroke="#004499"
          stroke-width="0.5"
        />
        <text
          x="68"
          y="26"
          font-family="Arial, sans-serif"
          font-size="5.5"
          fill="white"
          text-anchor="middle"
          font-weight="bold"
        >
          SONGLE
        </text>
        <text
          x="68"
          y="34"
          font-family="Arial, sans-serif"
          font-size="3.5"
          fill="white"
          text-anchor="middle"
        >
          SRD-05VDC-SL-C
        </text>
        <text
          x="68"
          y="44"
          font-family="Arial, sans-serif"
          font-size="4"
          fill="white"
          text-anchor="middle"
          font-weight="bold"
        >
          10A 250VAC
        </text>
        <text
          x="68"
          y="52"
          font-family="Arial, sans-serif"
          font-size="4"
          fill="white"
          text-anchor="middle"
          font-weight="bold"
        >
          10A 30VDC
        </text>

        <g fill="#228B22" stroke="#1a5c1a">
          <rect x="98" y="12" width="18" height="20" rx="1" />
          <rect x="98" y="34" width="18" height="20" rx="1" />
          <rect x="98" y="56" width="18" height="20" rx="1" />
        </g>
        <g fill="#999">
          <circle cx="107" cy="22" r="4.5" />
          <circle cx="107" cy="44" r="4.5" />
          <circle cx="107" cy="66" r="4.5" />
          <rect x="104" y="21.5" width="6" height="1" fill="#444" transform="rotate(45, 107, 22)" />
          <rect x="104" y="43.5" width="6" height="1" fill="#444" transform="rotate(45, 107, 44)" />
          <rect x="104" y="65.5" width="6" height="1" fill="#444" transform="rotate(45, 107, 66)" />
        </g>

        <text
          x="94"
          y="24"
          font-family="Arial, sans-serif"
          font-size="5"
          fill="white"
          text-anchor="end"
        >
          NO
        </text>
        <text
          x="94"
          y="46"
          font-family="Arial, sans-serif"
          font-size="5"
          fill="white"
          text-anchor="end"
        >
          COM
        </text>
        <text
          x="94"
          y="68"
          font-family="Arial, sans-serif"
          font-size="5"
          fill="white"
          text-anchor="end"
        >
          NC
        </text>

        <circle cx="15" cy="18" r="2.5" fill="#ff0000" filter="url(#ledFilter)" />
        <text
          x="15"
          y="28"
          font-family="Arial, sans-serif"
          font-size="5"
          fill="#aaa"
          text-anchor="middle"
        >
          PWR
        </text>

        <circle
          cx="32"
          cy="18"
          r="2.5"
          fill="${signal ? '#00ff00' : '#003300'}"
          filter="url(#ledFilter)"
        />
        <text
          x="32"
          y="28"
          font-family="Arial, sans-serif"
          font-size="5"
          fill="#aaa"
          text-anchor="middle"
        >
          SIG
        </text>

        <rect x="12" y="38" width="10" height="10" rx="1" fill="#222" />
        <rect x="28" y="40" width="8" height="8" rx="1" fill="#222" />

        <g stroke="rgba(255,255,255,0.5)" stroke-width="0.8" fill="none">
          <path d="M 88,44 L 92,44" />
          <line x1="92" y1="44" x2="97" y2="${armTargetY}" stroke="yellow" stroke-width="1.2" />
          <circle cx="98" cy="22" r="0.8" fill="white" stroke="none" />
          <circle cx="98" cy="66" r="0.8" fill="white" stroke="none" />
        </g>
      </svg>
    `;
  }
}
