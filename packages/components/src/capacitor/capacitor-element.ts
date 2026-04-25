import { html, css, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin } from '../pin';

@customElement('ele-capacitor')
export class CapacitorElement extends LitElement {
  @property() capacitance = '10uF';
  @property() get value() {
    return this.capacitance;
  }
  set value(v: string) {
    this.capacitance = v;
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }

  readonly pinInfo: ElementPin[] = [
    { name: '-', x: 14.17, y: 75.6, number: 1, signals: [] },
    { name: '+', x: 23.62, y: 75.6, number: 2, signals: [] },
  ];

  render() {
    return html`
      <svg
        width="10mm"
        height="20mm"
        version="1.1"
        viewBox="0 0 38 76"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cylBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#2c3e50;stop-opacity:1" /> <!-- Dark Side -->
            <stop offset="40%" style="stop-color:#4a6278;stop-opacity:1" /> <!-- Highlight -->
            <stop offset="100%" style="stop-color:#1a252f;stop-opacity:1" /> <!-- Dark Side -->
          </linearGradient>
           <linearGradient id="silverStripe" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" style="stop-color:#bdc3c7;stop-opacity:1" />
            <stop offset="50%" style="stop-color:#ecf0f1;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#bdc3c7;stop-opacity:1" />
          </linearGradient>
          <filter id="cshadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1" />
            <feOffset dx="1" dy="1" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- Leads -->
        <!-- Negative Lead (Left, shorter visual usually, but here same length for breadboard) -->
        <rect x="13.5" y="45" width="1.5" height="31" fill="#bdc3c7" />
        
        <!-- Positive Lead (Right) -->
        <rect x="23" y="45" width="1.5" height="31" fill="#bdc3c7" />

        <!-- Body Group -->
        <g filter="url(#cshadow)">
           <!-- Main Cylinder Body -->
           <path d="M 4,10 L 4,45 Q 19,50 34,45 L 34,10" fill="url(#cylBody)" />
           
           <!-- Negative Stripe (Left side) -->
           <path d="M 4,10 L 4,45 Q 9,47 12,45 L 12,10" fill="url(#silverStripe)" opacity="0.9" />
           <!-- Minus symbols on stripe -->
           <rect x="6.5" y="15" width="3" height="1" fill="#333" />
           <rect x="6.5" y="25" width="3" height="1" fill="#333" />
           <rect x="6.5" y="35" width="3" height="1" fill="#333" />

           <!-- Top Cap (Aluminum) -->
           <ellipse cx="19" cy="10" rx="15" ry="5" fill="#d5d8dc" stroke="#95a5a6" stroke-width="0.5" />
           <!-- Indent on cap -->
           <ellipse cx="19" cy="10" rx="10" ry="3" fill="none" stroke="#bdc3c7" stroke-width="0.5" />
        </g>

        <!-- Connection Points -->
           <circle cx="14.17" cy="74" r="2" fill="#bdc3c7" stroke="#7f8c8d" stroke-width="0.5" />
           <circle cx="23.62" cy="74" r="2" fill="#bdc3c7" stroke="#7f8c8d" stroke-width="0.5" />

      </svg>
    `;
  }
}
