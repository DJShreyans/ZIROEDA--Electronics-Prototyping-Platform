import { html, css, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin } from '../pin';

@customElement('ele-ceramic-capacitor')
export class CeramicCapacitorElement extends LitElement {
  @property() capacitance = '100nF';

  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }

  readonly pinInfo: ElementPin[] = [
    { name: '1', x: 10.08, y: 56.7, number: 1, signals: [] },
    { name: '2', x: 20.16, y: 56.7, number: 2, signals: [] },
  ];

  render() {
    return html`
      <svg
        width="8mm"
        height="15mm"
        version="1.1"
        viewBox="0 0 30 60"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <!-- Bulbous 3D gradient -->
          <radialGradient id="ceramicBulb" cx="35%" cy="35%" r="60%" fx="20%" fy="20%">
            <stop offset="0%" style="stop-color:#f39c12;stop-opacity:1" /> <!-- Highlight -->
            <stop offset="50%" style="stop-color:#d35400;stop-opacity:1" /> <!-- Main Orange -->
            <stop offset="100%" style="stop-color:#a04000;stop-opacity:1" /> <!-- Shadow edge -->
          </radialGradient>
          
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
        <line x1="10" y1="20" x2="10" y2="60" stroke="#bdc3c7" stroke-width="1.8" />
        <line x1="20" y1="20" x2="20" y2="60" stroke="#bdc3c7" stroke-width="1.8" />

        <!-- Body (The Bulb) -->
        <g filter="url(#cshadow)">
           <!-- Main Round Body -->
           <circle cx="15" cy="18" r="13" fill="url(#ceramicBulb)" stroke="#873600" stroke-width="0.5" />
           
           <!-- Shine/Reflection -->
           <ellipse cx="10" cy="12" rx="4" ry="2" fill="#ffffff" opacity="0.3" transform="rotate(-45, 10, 12)" />
        </g>

        <!-- Connection Points -->
        <circle cx="10" cy="58" r="1.5" fill="#bdc3c7" />
        <circle cx="20" cy="58" r="1.5" fill="#bdc3c7" />
      </svg>
    `;
  }
}
