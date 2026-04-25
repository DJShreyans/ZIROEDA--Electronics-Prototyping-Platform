import { html, css, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin } from '../pin';

@customElement('battery-9v')
export class Battery9VElement extends LitElement {
  @property({ type: Number }) voltage = 7.4; // 2S Li-ion nominal

  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }

  readonly pinInfo: ElementPin[] = [
    { name: '-', x: 37.8, y: 7.56, number: 2, signals: [] },
    { name: '+', x: 83.16, y: 7.56, number: 1, signals: [] },
  ];

  render() {
    return html`
      <svg
        width="32mm"
        height="64mm"
        version="1.1"
        viewBox="0 0 80 160"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="blueCell" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#1976D2;stop-opacity:1" />
            <stop offset="40%" style="stop-color:#42A5F5;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#1565C0;stop-opacity:1" />
          </linearGradient>
          <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
            <feOffset dx="1" dy="2" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#shadow)">
          <!-- Main Plastic Holder Body -->
          <rect x="5" y="10" width="70" height="145" rx="4" fill="#1a1a1a" stroke="#000" stroke-width="1" />
          
          <!-- Inner divider -->
          <line x1="40" y1="10" x2="40" y2="155" stroke="#000" stroke-width="2" />

          <!-- Left Cell (18650) -->
          <rect x="8" y="15" width="29" height="135" rx="2" fill="url(#blueCell)" />
          <!-- Cell top terminal -->
          <rect x="15" y="12" width="15" height="3" fill="#ccc" />
          <!-- Cell wrapper text -->
          <text x="22" y="80" transform="rotate(-90, 22, 80)" font-family="Arial" font-size="8" fill="white" opacity="0.8" text-anchor="middle">18650 3.7V</text>

          <!-- Right Cell (18650) -->
          <rect x="43" y="15" width="29" height="135" rx="2" fill="url(#blueCell)" />
          <!-- Cell top terminal -->
          <rect x="50" y="12" width="15" height="3" fill="#ccc" />
           <text x="57" y="80" transform="rotate(-90, 57, 80)" font-family="Arial" font-size="8" fill="white" opacity="0.8" text-anchor="middle">18650 3.7V</text>

          <!-- Wires -->
          <!-- Black Wire (-) -->
          <path d="M 25,10 C 25,0 25,0 25,-4" stroke="#111" stroke-width="2" fill="none" />
          <circle cx="25" cy="5" r="2" fill="#111" /> <!-- Connection Point -->

          <!-- Red Wire (+) -->
          <path d="M 55,10 C 55,0 55,0 55,-4" stroke="#D32F2F" stroke-width="2" fill="none" />
          <circle cx="55" cy="5" r="2" fill="#D32F2F" /> <!-- Connection Point -->
          
          <!-- Polarity Labels on Case -->
           <text x="25" y="150" font-family="Arial" font-size="10" fill="#555" text-anchor="middle" font-weight="bold">-</text>
           <text x="55" y="150" font-family="Arial" font-size="10" fill="#555" text-anchor="middle" font-weight="bold">+</text>

        </g>
      </svg>
    `;
  }
}
