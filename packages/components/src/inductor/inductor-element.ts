import { html, css, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin } from '../pin';

@customElement('ele-inductor')
export class InductorElement extends LitElement {
  @property() inductance = '100uH';
  @property() get value() {
    return this.inductance;
  }
  set value(v: string) {
    this.inductance = v;
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }

  readonly pinInfo: ElementPin[] = [
    { name: '1', x: 13, y: 50, number: 1, signals: [] },
    { name: '2', x: 40, y: 50, number: 2, signals: [] },
  ];

  render() {
    return html`
      <svg
        width="14mm"
        height="14mm"
        version="1.1"
        viewBox="0 0 53 53"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="wireShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="0.5" />
            <feOffset dx="0.5" dy="0.5" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- Leads -->
        <path d="M 17,40 L 13,50" stroke="#ccc" stroke-width="2" fill="none" />
        <path d="M 36,40 L 40,50" stroke="#ccc" stroke-width="2" fill="none" />

        <!-- Toroid Core (Yellow/White Iron Powder look) -->
        <circle cx="26.5" cy="26.5" r="18" fill="#F4D03F" stroke="#B7950B" stroke-width="1" />
        <circle cx="26.5" cy="26.5" r="8" fill="#F3F4F6" stroke="#B7950B" stroke-width="1" /> <!-- Inner hole -->

        <!-- Side color indicating coating (White side) -->
        <path d="M 44.5,26.5 A 18,18 0 0 1 26.5,44.5 L 26.5,34.5 A 8,8 0 0 0 34.5,26.5 Z" fill="#ffffff" opacity="0.4" />

        <!-- Copper Windings -->
        <g stroke="#D35400" stroke-width="2.5" fill="none" filter="url(#wireShadow)" stroke-linecap="round">
           <!-- Manually placed winding loops to look like a spiral -->
           <!-- Top -->
           <path d="M 23,8.5 L 23,19" />
           <path d="M 30,8.5 L 30,19" />
           
           <!-- Top Right -->
           <path d="M 38,12 L 34,21" />
           <path d="M 43,18 L 37,25" />

           <!-- Right -->
           <path d="M 44.5,26.5 L 34.5,26.5" />
           
           <!-- Bottom Right -->
           <path d="M 43,35 L 37,28" />
           <path d="M 38,41 L 34,32" />

           <!-- Bottom Left -->
           <path d="M 15,41 L 19,32" />
           <path d="M 10,35 L 16,28" />

           <!-- Left -->
           <path d="M 8.5,26.5 L 18.5,26.5" />

           <!-- Top Left -->
           <path d="M 10,18 L 16,25" />
           <path d="M 15,12 L 19,21" />
        </g>
        
        <!-- Connection Points -->
        <circle cx="13" cy="50" r="1.5" fill="#ccc" />
        <circle cx="40" cy="50" r="1.5" fill="#ccc" />

      </svg>
    `;
  }
}
