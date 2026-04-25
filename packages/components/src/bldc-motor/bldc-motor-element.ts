import { html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import { ElementPin } from '../pin';

@customElement('bldc-motor')
export class BldcMotorElement extends LitElement {
  readonly pinInfo: ElementPin[] = [
    { name: 'A', y: 205, x: 60, number: 1, signals: [] },
    { name: 'B', y: 205, x: 100, number: 2, signals: [] },
    { name: 'C', y: 205, x: 140, number: 3, signals: [] },
  ];

  render() {
    return html`
      <svg
        width="200px"
        height="220px"
        version="1.1"
        viewBox="0 0 200 220"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="metalGrad" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" style="stop-color:#f0f0f0;stop-opacity:1" />
            <stop offset="70%" style="stop-color:#aaaaaa;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#777777;stop-opacity:1" />
          </radialGradient>
          <linearGradient id="shaftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#999;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#fff;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#999;stop-opacity:1" />
          </linearGradient>
          <filter id="dropShadow" height="130%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
            <feOffset dx="2" dy="2" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.5" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g id="motor-body" filter="url(#dropShadow)">
          <circle cx="100" cy="100" r="90" fill="#444444" stroke="#222222" stroke-width="2" />
          <circle cx="100" cy="100" r="75" fill="#555555" stroke="#333333" stroke-width="1" />

          <g fill="#222222">
            <circle cx="40" cy="40" r="8" />
            <circle cx="160" cy="40" r="8" />
            <circle cx="40" cy="160" r="8" />
            <circle cx="160" cy="160" r="8" />
          </g>
        </g>

        <g id="motor-rotor">
          <circle cx="100" cy="100" r="40" fill="url(#metalGrad)" stroke="#666" stroke-width="2" />
          <circle cx="100" cy="100" r="10" fill="url(#shaftGrad)" />
          <rect x="97" y="65" width="6" height="20" fill="#333333" rx="2" />
        </g>

        <g id="connector-terminals" transform="translate(0, 190)">
          <rect
            x="40"
            y="0"
            width="120"
            height="30"
            rx="5"
            fill="#333333"
            stroke="#222222"
            stroke-width="2"
          />

          <g id="pin-A" transform="translate(60, 15)" style="cursor: pointer;">
            <circle cx="0" cy="0" r="8" fill="#d4af37" stroke="#aa8c2c" stroke-width="2" />
            <circle cx="0" cy="0" r="3" fill="#222222" />
            <text
              x="0"
              y="-12"
              text-anchor="middle"
              fill="#ffffff"
              font-family="sans-serif"
              font-size="10px"
              font-weight="bold"
            >
              A
            </text>
          </g>

          <g id="pin-B" transform="translate(100, 15)" style="cursor: pointer;">
            <circle cx="0" cy="0" r="8" fill="#d4af37" stroke="#aa8c2c" stroke-width="2" />
            <circle cx="0" cy="0" r="3" fill="#222222" />
            <text
              x="0"
              y="-12"
              text-anchor="middle"
              fill="#ffffff"
              font-family="sans-serif"
              font-size="10px"
              font-weight="bold"
            >
              B
            </text>
          </g>

          <g id="pin-C" transform="translate(140, 15)" style="cursor: pointer;">
            <circle cx="0" cy="0" r="8" fill="#d4af37" stroke="#aa8c2c" stroke-width="2" />
            <circle cx="0" cy="0" r="3" fill="#222222" />
            <text
              x="0"
              y="-12"
              text-anchor="middle"
              fill="#ffffff"
              font-family="sans-serif"
              font-size="10px"
              font-weight="bold"
            >
              C
            </text>
          </g>
        </g>
      </svg>
    `;
  }
}
