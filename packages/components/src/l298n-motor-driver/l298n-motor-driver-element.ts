import { html, css, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('l298n-motor-driver')
export class L298NMotorDriverElement extends LitElement {
  static styles = css`
    :host {
      display: block;
      width: 43mm;
      height: 43mm;
    }
    svg {
      width: 100%;
      height: 100%;
    }
  `;
  readonly pinInfo: any[] = [
    { name: 'OUT1', x: 18.9, y: 88.83, signals: [] },
    { name: 'OUT2', x: 18.9, y: 115.29, signals: [] },
    { name: 'OUT3', x: 143.64, y: 88.83, signals: [] },
    { name: 'OUT4', x: 143.64, y: 115.29, signals: [] },
    { name: '12V', x: 51.03, y: 132.3, signals: [] },
    { name: 'GND', x: 69.93, y: 132.3, signals: [] },
    { name: '5V', x: 88.83, y: 132.3, signals: [] },
    { name: 'ENA', x: 105.84, y: 130.41, signals: [] },
    { name: 'IN1', x: 115.29, y: 130.41, signals: [] },
    { name: 'IN2', x: 124.74, y: 130.41, signals: [] },
    { name: 'IN3', x: 134.19, y: 130.41, signals: [] },
    { name: 'IN4', x: 143.64, y: 130.41, signals: [] },
    { name: 'ENB', x: 153.09, y: 130.41, signals: [] },
  ];

  render() {
    return html`
      <svg width="43mm" height="43mm" viewBox="0 0 43 43" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="heatsink-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#1a1a1a" />
            <stop offset="20%" stop-color="#4d4d4d" />
            <stop offset="40%" stop-color="#1a1a1a" />
            <stop offset="60%" stop-color="#4d4d4d" />
            <stop offset="80%" stop-color="#1a1a1a" />
            <stop offset="100%" stop-color="#333" />
          </linearGradient>
          <linearGradient id="chip-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#333" />
            <stop offset="100%" stop-color="#111" />
          </linearGradient>
          <linearGradient id="terminal-blue" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#2196f3" />
            <stop offset="100%" stop-color="#1565c0" />
          </linearGradient>
          <radialGradient id="screw-head" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#eee" />
            <stop offset="80%" stop-color="#ccc" />
            <stop offset="100%" stop-color="#999" />
          </radialGradient>
          <radialGradient id="cap-grad" cx="30%" cy="30%" r="50%">
            <stop offset="0%" stop-color="#fff" stop-opacity="0.5" />
            <stop offset="100%" stop-color="#000" stop-opacity="0" />
          </radialGradient>
        </defs>

        <!-- PCB Base -->
        <rect x="0" y="0" width="43" height="43" rx="2" ry="2" fill="#d32f2f" />

        <!-- Heatsink -->
        <g transform="translate(9, 2)">
          <!-- Main block -->
          <rect x="0" y="0" width="25" height="15" fill="url(#heatsink-grad)" />
          <!-- Fins (visualized by the gradient, but let's add some top detail) -->
          <path
            d="M0,0 L0,15 M5,0 L5,15 M10,0 L10,15 M15,0 L15,15 M20,0 L20,15 M25,0 L25,15"
            stroke="#000"
            stroke-width="0.5"
            opacity="0.5"
          />
          <!-- Label on Heatsink -->
          <text x="12.5" y="5" font-family="Arial" font-size="3" fill="#fff" text-anchor="middle">
            L298N
          </text>
        </g>

        <!-- L298N Chip -->
        <g transform="translate(11.5, 10)">
          <!-- Metal Tab -->
          <rect x="2" y="-2" width="16" height="4" fill="#silver" />
          <!-- Body -->
          <rect x="0" y="2" width="20" height="10" fill="url(#chip-grad)" rx="1" />
          <!-- Text -->
          <text x="10" y="8" font-family="monospace" font-size="2" fill="#aaa" text-anchor="middle">
            L298N
          </text>
          <!-- Pins -->
          <g transform="translate(1, 12)" fill="#silver" stroke="#888" stroke-width="0.2">
            <!-- 15 pins, staggered -->
            <!-- Front row (odd) -->
            <rect x="0.5" y="0" width="1" height="3" />
            <rect x="2.9" y="0" width="1" height="3" />
            <rect x="5.3" y="0" width="1" height="3" />
            <rect x="7.7" y="0" width="1" height="3" />
            <rect x="10.1" y="0" width="1" height="3" />
            <rect x="12.5" y="0" width="1" height="3" />
            <rect x="14.9" y="0" width="1" height="3" />
            <rect x="17.3" y="0" width="1" height="3" />

            <!-- Back row (even) - slightly behind/shorter visually or offset -->
            <rect x="1.7" y="-1" width="1" height="4" fill="#999" />
            <rect x="4.1" y="-1" width="1" height="4" fill="#999" />
            <rect x="6.5" y="-1" width="1" height="4" fill="#999" />
            <rect x="8.9" y="-1" width="1" height="4" fill="#999" />
            <rect x="11.3" y="-1" width="1" height="4" fill="#999" />
            <rect x="13.7" y="-1" width="1" height="4" fill="#999" />
            <rect x="16.1" y="-1" width="1" height="4" fill="#999" />
          </g>
        </g>

        <!-- Terminal Blocks -->
        <!-- Motor A (Left) -->
        <g transform="translate(0, 20)">
          <rect
            x="0"
            y="0"
            width="10"
            height="14"
            fill="url(#terminal-blue)"
            stroke="#0d47a1"
            stroke-width="0.2"
          />
          <!-- Screws -->
          <circle
            cx="5"
            cy="3.5"
            r="2.5"
            fill="url(#screw-head)"
            stroke="#999"
            stroke-width="0.2"
          />
          <path d="M3.5,3.5 L6.5,3.5 M5,2 L5,5" stroke="#666" stroke-width="0.5" />

          <circle
            cx="5"
            cy="10.5"
            r="2.5"
            fill="url(#screw-head)"
            stroke="#999"
            stroke-width="0.2"
          />
          <path d="M3.5,10.5 L6.5,10.5 M5,9 L5,12" stroke="#666" stroke-width="0.5" />
        </g>

        <!-- Motor B (Right) -->
        <g transform="translate(33, 20)">
          <rect
            x="0"
            y="0"
            width="10"
            height="14"
            fill="url(#terminal-blue)"
            stroke="#0d47a1"
            stroke-width="0.2"
          />
          <!-- Screws -->
          <circle
            cx="5"
            cy="3.5"
            r="2.5"
            fill="url(#screw-head)"
            stroke="#999"
            stroke-width="0.2"
          />
          <path d="M3.5,3.5 L6.5,3.5 M5,2 L5,5" stroke="#666" stroke-width="0.5" />

          <circle
            cx="5"
            cy="10.5"
            r="2.5"
            fill="url(#screw-head)"
            stroke="#999"
            stroke-width="0.2"
          />
          <path d="M3.5,10.5 L6.5,10.5 M5,9 L5,12" stroke="#666" stroke-width="0.5" />
        </g>

        <!-- Power (Bottom) -->
        <g transform="translate(11, 30)">
          <rect
            x="0"
            y="0"
            width="15"
            height="10"
            fill="url(#terminal-blue)"
            stroke="#0d47a1"
            stroke-width="0.2"
          />
          <!-- Screws (3) -->
          <circle
            cx="2.5"
            cy="5"
            r="2.5"
            fill="url(#screw-head)"
            stroke="#999"
            stroke-width="0.2"
          />
          <path d="M1,5 L4,5 M2.5,3.5 L2.5,6.5" stroke="#666" stroke-width="0.5" />

          <circle
            cx="7.5"
            cy="5"
            r="2.5"
            fill="url(#screw-head)"
            stroke="#999"
            stroke-width="0.2"
          />
          <path d="M6,5 L9,5 M7.5,3.5 L7.5,6.5" stroke="#666" stroke-width="0.5" />

          <circle
            cx="12.5"
            cy="5"
            r="2.5"
            fill="url(#screw-head)"
            stroke="#999"
            stroke-width="0.2"
          />
          <path d="M11,5 L14,5 M12.5,3.5 L12.5,6.5" stroke="#666" stroke-width="0.5" />
        </g>

        <!-- Header Pins (Control Logic) -->
        <g transform="translate(27, 34)">
          <!-- Black plastic base -->
          <rect x="0" y="0" width="15" height="2.5" fill="#111" />
          <!-- Pins (6) -->
          <g fill="#silver" stroke="#666" stroke-width="0.2">
            <rect x="1" y="0.5" width="1.5" height="1.5" />
            <rect x="3.5" y="0.5" width="1.5" height="1.5" />
            <rect x="6" y="0.5" width="1.5" height="1.5" />
            <rect x="8.5" y="0.5" width="1.5" height="1.5" />
            <rect x="11" y="0.5" width="1.5" height="1.5" />
            <rect x="13.5" y="0.5" width="1.5" height="1.5" />
          </g>
        </g>

        <!-- 78M05 Regulator -->
        <g transform="translate(20, 14)">
          <!-- Tab -->
          <rect x="0" y="0" width="6" height="2" fill="#silver" />
          <!-- Body -->
          <rect x="0" y="2" width="6" height="5" fill="#111" />
          <text x="3" y="5" font-family="Arial" font-size="1.5" fill="#aaa" text-anchor="middle">
            78M05
          </text>
        </g>

        <!-- Large Capacitor -->
        <g transform="translate(14, 24)">
          <circle cx="0" cy="0" r="4" fill="#111" stroke="#333" stroke-width="0.2" />
          <!-- Silver top segment -->
          <path d="M-2.5,-3 A4,4 0 0,1 2.5,-3 L0,0 Z" fill="#silver" opacity="0.8" />
          <!-- Shiny reflection -->
          <circle cx="-1" cy="-1" r="1.5" fill="url(#cap-grad)" />
        </g>

        <!-- Small Capacitor -->
        <g transform="translate(22, 28)">
          <circle cx="0" cy="0" r="2.5" fill="#111" stroke="#333" stroke-width="0.2" />
          <!-- Silver top segment -->
          <path d="M-1.5,-2 A2.5,2.5 0 0,1 1.5,-2 L0,0 Z" fill="#silver" opacity="0.8" />
          <!-- Shiny reflection -->
          <circle cx="-0.5" cy="-0.5" r="1" fill="url(#cap-grad)" />
        </g>

        <!-- Diodes (M7) -->
        <!-- Left Column (4) -->
        <g transform="translate(11, 15)">
          <g transform="translate(0, 0)">
            <rect x="0" y="0" width="2" height="3" fill="#111" />
            <rect x="0" y="2" width="2" height="0.5" fill="#ccc" />
          </g>
          <g transform="translate(0, 4)">
            <rect x="0" y="0" width="2" height="3" fill="#111" />
            <rect x="0" y="2" width="2" height="0.5" fill="#ccc" />
          </g>
          <g transform="translate(0, 8)">
            <rect x="0" y="0" width="2" height="3" fill="#111" />
            <rect x="0" y="2" width="2" height="0.5" fill="#ccc" />
          </g>
          <g transform="translate(0, 12)">
            <rect x="0" y="0" width="2" height="3" fill="#111" />
            <rect x="0" y="2" width="2" height="0.5" fill="#ccc" />
          </g>
        </g>
        <!-- Right Column (4) -->
        <g transform="translate(30, 15)">
          <g transform="translate(0, 0)">
            <rect x="0" y="0" width="2" height="3" fill="#111" />
            <rect x="0" y="2" width="2" height="0.5" fill="#ccc" />
          </g>
          <g transform="translate(0, 4)">
            <rect x="0" y="0" width="2" height="3" fill="#111" />
            <rect x="0" y="2" width="2" height="0.5" fill="#ccc" />
          </g>
          <g transform="translate(0, 8)">
            <rect x="0" y="0" width="2" height="3" fill="#111" />
            <rect x="0" y="2" width="2" height="0.5" fill="#ccc" />
          </g>
          <g transform="translate(0, 12)">
            <rect x="0" y="0" width="2" height="3" fill="#111" />
            <rect x="0" y="2" width="2" height="0.5" fill="#ccc" />
          </g>
        </g>

        <!-- Silk Screen Labels -->
        <g font-family="Arial" font-size="1.5" fill="#fff" text-anchor="middle">
          <!-- Board Name -->
          <text x="36" y="30" font-size="2" font-weight="bold">HW-095</text>

          <!-- Header Pins -->
          <g transform="translate(27, 38)" font-size="1">
            <text x="1.75" y="0">ENA</text>
            <text x="4.25" y="0">IN1</text>
            <text x="6.75" y="0">IN2</text>
            <text x="9.25" y="0">IN3</text>
            <text x="11.75" y="0">IN4</text>
            <text x="14.25" y="0">ENB</text>
          </g>

          <!-- Terminals -->
          <text x="12" y="24" font-size="1.2" text-anchor="start">OUT1</text>
          <text x="12" y="31" font-size="1.2" text-anchor="start">OUT2</text>

          <text x="31" y="24" font-size="1.2" text-anchor="end">OUT3</text>
          <text x="31" y="31" font-size="1.2" text-anchor="end">OUT4</text>

          <g transform="translate(11, 29)" font-size="1.2">
            <text x="2.5" y="0">+12V</text>
            <text x="7.5" y="0">GND</text>
            <text x="12.5" y="0">+5V</text>
          </g>
        </g>

        <!-- Mounting Holes -->
        <g fill="#e0e0e0" stroke="#b71c1c" stroke-width="0.5">
          <circle cx="3.5" cy="3.5" r="1.6" />
          <circle cx="39.5" cy="3.5" r="1.6" />
          <circle cx="3.5" cy="39.5" r="1.6" />
          <circle cx="39.5" cy="39.5" r="1.6" />
        </g>
        <g fill="#fff">
          <circle cx="3.5" cy="3.5" r="1" />
          <circle cx="39.5" cy="3.5" r="1" />
          <circle cx="3.5" cy="39.5" r="1" />
          <circle cx="39.5" cy="39.5" r="1" />
        </g>
      </svg>
    `;
  }
}
