import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { analog, ElementPin, GND, VCC } from '../pin';

@customElement('soil-moisture-sensor')
export class SoilMoistureSensorElement extends LitElement {
  @property({ type: Number }) moisture = 0;
  @property({ type: Number }) threshold = 0.5;
  @property({ type: Boolean }) ledPower = true;
  @property({ type: Boolean }) ledSignal = false;

  readonly pinInfo: ElementPin[] = [
    { name: 'VCC', x: 41.58, y: 20.79, number: 1, signals: [VCC()] },
    { name: 'GND', x: 56.7, y: 20.79, number: 2, signals: [GND()] },
    { name: 'SIG', x: 71.82, y: 20.79, number: 3, signals: [analog(0)] },
  ];

  @property({ type: Boolean }) isDragging = false;

  private onPointerDown(e: PointerEvent) {
    this.isDragging = true;
    this.updateMoistureFromEvent(e);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    e.stopPropagation();
  }

  private onPointerMove(e: PointerEvent) {
    if (this.isDragging) {
      this.updateMoistureFromEvent(e);
    }
  }

  private onPointerUp(e: PointerEvent) {
    this.isDragging = false;
    (e.currentTarget as Element).releasePointerCapture(e.pointerId);
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  private updateMoistureFromEvent(e: PointerEvent) {
    const svg = this.shadowRoot?.querySelector('svg');
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left;

    const scaleX = 350 / rect.width;
    const svgX = x * scaleX;

    // Slider track is from x=90 to x=210 (width 120)
    const minX = 90;
    const maxX = 210;

    const rawValue = (svgX - minX) / (maxX - minX);
    this.moisture = Math.max(0, Math.min(1, rawValue));
  }

  render() {
    const { moisture, threshold, ledPower, ledSignal } = this;
    const knobRotation = (threshold - 0.5) * 270;

    // Slider Position
    const sliderMinX = 90;
    const sliderMaxX = 210;
    const sliderX = sliderMinX + (sliderMaxX - sliderMinX) * moisture;

    return html`
      <svg
        width="35mm"
        height="80mm"
        version="1.1"
        viewBox="0 0 350 800"
        xmlns="http://www.w3.org/2000/svg"
        style="touch-action: none;"
      >
        <defs>
          <filter id="ledFilter" x="-0.8" y="-0.8" height="5.2" width="5.8">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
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

        <path d="M20,20 Q20,0 40,0 L260,0 Q280,0 280,20 L280,200 L20,200 Z" fill="#D32F2F" />
        <path d="M20,200 L20,700 L50,780 L80,700 L80,200 Z" fill="#D32F2F" />
        <path d="M220,200 L220,700 L250,780 L280,700 L280,200 Z" fill="#D32F2F" />

        <path d="M25,220 L25,690 L50,770 L75,690 L75,220 Z" fill="#BDBDBD" />
        <path d="M225,220 L225,690 L250,770 L275,690 L275,220 Z" fill="#BDBDBD" />

        <g fill="#9E9E9E">
          <circle cx="35" cy="250" r="4" />
          <circle cx="65" cy="250" r="4" />
          <circle cx="35" cy="320" r="4" />
          <circle cx="65" cy="320" r="4" />
          <circle cx="35" cy="390" r="4" />
          <circle cx="65" cy="390" r="4" />
          <circle cx="35" cy="460" r="4" />
          <circle cx="65" cy="460" r="4" />
          <circle cx="35" cy="530" r="4" />
          <circle cx="65" cy="530" r="4" />
          <circle cx="35" cy="600" r="4" />
          <circle cx="65" cy="600" r="4" />
          <circle cx="35" cy="670" r="4" />
          <circle cx="65" cy="670" r="4" />
          <circle cx="50" cy="740" r="4" />

          <circle cx="235" cy="250" r="4" />
          <circle cx="265" cy="250" r="4" />
          <circle cx="235" cy="320" r="4" />
          <circle cx="265" cy="320" r="4" />
          <circle cx="235" cy="390" r="4" />
          <circle cx="265" cy="390" r="4" />
          <circle cx="235" cy="460" r="4" />
          <circle cx="265" cy="460" r="4" />
          <circle cx="235" cy="530" r="4" />
          <circle cx="265" cy="530" r="4" />
          <circle cx="235" cy="600" r="4" />
          <circle cx="265" cy="600" r="4" />
          <circle cx="235" cy="670" r="4" />
          <circle cx="265" cy="670" r="4" />
          <circle cx="250" cy="740" r="4" />
        </g>

        <circle cx="40" cy="40" r="15" fill="white" />
        <circle cx="260" cy="40" r="15" fill="white" />

        <!-- Power LED -->
        <circle cx="30" cy="75" r="5" fill="${ledPower ? '#ff0000' : '#660000'}" />

        <!-- Signal LED -->
        <circle cx="270" cy="150" r="5" fill="${ledSignal ? '#00ff00' : '#004400'}" />

        <rect x="90" y="20" width="120" height="80" fill="none" stroke="white" stroke-width="2" />
        <circle cx="110" cy="55" r="10" fill="#BDBDBD" />
        <circle cx="150" cy="55" r="10" fill="#BDBDBD" />
        <rect x="180" y="45" width="20" height="20" fill="#BDBDBD" />
        <text x="110" y="35" font-family="Arial" font-size="14" fill="white" text-anchor="middle">
          VCC
        </text>
        <text x="150" y="35" font-family="Arial" font-size="14" fill="white" text-anchor="middle">
          GND
        </text>
        <text x="190" y="35" font-family="Arial" font-size="14" fill="white" text-anchor="middle">
          SIG
        </text>

        <!-- Potentiometer Area -->
        <g transform="translate(130, 145)">
          <rect x="0" y="0" width="40" height="25" fill="#212121" />
          <rect x="15" y="25" width="10" height="10" fill="#BDBDBD" />
          <rect x="15" y="-10" width="10" height="10" fill="#BDBDBD" />
          <rect x="-20" y="5" width="15" height="15" fill="#212121" />
          <rect x="45" y="5" width="15" height="15" fill="#212121" />

          <!-- Knob -->
          <g transform="translate(20, 12.5) rotate(${knobRotation})">
            <circle cx="0" cy="0" r="8" fill="#d0d0d0" />
            <rect x="-2" y="-8" width="4" height="16" fill="#333333" />
          </g>
        </g>

        <text x="150" y="195" font-family="Arial" font-size="20" fill="white" text-anchor="middle">
          Soil Moisture Sensor
        </text>
        <path
          d="M240,130 Q250,110 240,90 Q230,100 230,120 Q240,140 250,150 Q260,140 270,120 Q270,100 260,90 Q250,110 260,130 Q265,145 255,155 Q245,145 240,130 Z"
          fill="white"
        />

        <!-- Interactive Slider -->
        <g
          transform="translate(0, 450)"
          style="cursor: pointer"
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerUp}
        >
          <!-- Track Background -->
          <rect
            x="10"
            y="-10"
            width="280"
            height="20"
            rx="10"
            fill="#f0f0f0"
            stroke="#999"
            stroke-width="2"
          />

          <!-- Water Drop Icons -->
          <!-- Left (Empty/Low) -->
          <path
            transform="translate(5, 0) scale(0.8)"
            d="M0,0 Q10,-20 0,-40 Q-10,-20 0,0 Z"
            fill="#fff"
            stroke="#2196F3"
            stroke-width="2"
          />
          <path
            transform="translate(280, 0) scale(0.8)"
            d="M0,-5 Q5,-15 0,-25 Q-5,-15 0,-5 Z"
            fill="#fff"
          />

          <!-- Right (Full/High) -->
          <path
            transform="translate(290, 0) scale(0.8)"
            d="M0,0 Q10,-20 0,-40 Q-10,-20 0,0 Z"
            fill="#2196F3"
            stroke="#1976D2"
            stroke-width="2"
          />

          <!-- Slider Handle -->
          <g transform="translate(${sliderX}, 0)" filter="url(#shadow)">
            <circle cx="0" cy="0" r="15" fill="#333" stroke="#555" stroke-width="2" />
            <!-- Arrow icon inside handle -->
            <path d="M -5,-5 L 5,0 L -5,5 Z" fill="#fff" />
          </g>
        </g>
      </svg>
    `;
  }
}
