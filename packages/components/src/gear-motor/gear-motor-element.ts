import { html, css, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { ElementPin } from '../pin';

@customElement('gear-motor')
export class GearMotorElement extends LitElement {
  @property({ type: Boolean }) running = false;
  @property() direction: 'forward' | 'backward' = 'forward';
  @property({ type: Number }) rpm = 140;

  static get styles() {
    return css`
      .rotating {
        animation: spin 0.3s linear infinite;
        transform-box: fill-box;
        transform-origin: center;
      }
      .rotating.reverse {
        animation-direction: reverse;
      }
      @keyframes spin {
        0% {
          transform: scaleY(1);
        }
        25% {
          transform: scaleY(0.15);
        }
        50% {
          transform: scaleY(-1);
        }
        75% {
          transform: scaleY(0.15);
        }
        100% {
          transform: scaleY(1);
        }
      }
    `;
  }

  readonly pinInfo: ElementPin[] = [
    { name: '+', x: 120, y: 260, number: 1, signals: [] },
    { name: '-', x: 80, y: 260, number: 2, signals: [] },
  ];

  render() {
    const { running, direction, rpm } = this;
    const duration = rpm > 0 ? 60 / rpm : 0;
    const shaftStyles = {
      animationDuration: `${duration}s`,
    };

    return html`
      <svg
        width="200px"
        height="300px"
        version="1.1"
        viewBox="0 0 200 300"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="yellowBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#f7ce00;stop-opacity:1" />
            <stop offset="20%" style="stop-color:#ffe64d;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#f7ce00;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#d4b000;stop-opacity:1" />
          </linearGradient>

          <linearGradient id="metalCase" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#999;stop-opacity:1" />
            <stop offset="40%" style="stop-color:#fff;stop-opacity:1" />
            <stop offset="60%" style="stop-color:#ccc;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#888;stop-opacity:1" />
          </linearGradient>

          <linearGradient id="shaftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:#eee;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#ccc;stop-opacity:1" />
          </linearGradient>

          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
            <feOffset dx="2" dy="2" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g id="motor-shaft" transform="translate(100, 80)">
          <!-- Base Shaft with rotation animation -->
          <rect
            class="${classMap({ rotating: running, reverse: direction === 'backward' })}"
            style="${styleMap(shaftStyles)}"
            x="-90"
            y="-8"
            width="180"
            height="16"
            rx="3"
            fill="url(#shaftGrad)"
            stroke="#999"
            stroke-width="1"
            stroke-dasharray="1 0" 
          />
        </g>

        <g id="motor-body" filter="url(#shadow)">
          <!-- Metal Motor Can -->
          <rect
            x="65"
            y="190"
            width="70"
            height="60"
            fill="url(#metalCase)"
            stroke="#555"
            stroke-width="1"
          />

          <!-- Yellow Gearbox Housing -->
          <path
            d="
            M 60,190 
            L 60,60 
            L 50,60  L 50,40 
            L 150,40 
            L 150,60 
            L 140,60 
            L 140,190 
            Q 140,200 135,200 
            L 65,200 
            Q 60,200 60,190 
            Z"
            fill="url(#yellowBody)"
            stroke="#cc9900"
            stroke-width="2"
          />

          <rect
            x="92"
            y="25"
            width="16"
            height="15"
            fill="#f7ce00"
            stroke="#cc9900"
            stroke-width="2"
          />

          <path d="M 60,190 Q 100,210 140,190" fill="none" stroke="#eebb00" stroke-width="3" />
        </g>

        <!-- Vertical Rod/Shaft (Encoder axle) -->
        <rect
          x="96"
          y="250"
          width="8"
          height="15"
          fill="#222222"
          stroke="#000000"
          stroke-width="1"
        />

        <!-- Terminals at BACK (Bottom) -->
        <g id="terminals">
          <g id="pin-pos" transform="translate(112, 250)" style="cursor: pointer;">
            <!-- Terminal Tab -->
            <path
              d="M 0,0 L 15,0 L 15,10 L 0,10 Z"
              fill="#d4af37"
              stroke="#b8860b"
              stroke-width="1"
            />
            <!-- Solder Hole/Point -->
            <circle cx="7.5" cy="5" r="3" fill="#222" stroke="#d4af37" stroke-width="1" />
            <rect x="-5" y="-5" width="25" height="20" fill="transparent" />
          </g>

          <g id="pin-neg" transform="translate(73, 250)" style="cursor: pointer;">
             <!-- Terminal Tab -->
            <path
              d="M 0,0 L 15,0 L 15,10 L 0,10 Z"
              fill="#d4af37"
              stroke="#b8860b"
              stroke-width="1"
            />
             <!-- Solder Hole/Point -->
            <circle cx="7.5" cy="5" r="3" fill="#222" stroke="#d4af37" stroke-width="1" />
            <rect x="-5" y="-5" width="25" height="20" fill="transparent" />
          </g>
        </g>

        <!-- Labels -->
        <text x="75" y="275" font-family="sans-serif" font-size="12" fill="#666" font-weight="bold">-</text>
        <text x="118" y="275" font-family="sans-serif" font-size="12" fill="#666" font-weight="bold">+</text>
      </svg>
    `;
  }
}
