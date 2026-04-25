import { html, css, LitElement, svg } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ElementPin } from '../pin';

export type BreadboardType = 'full' | 'half' | 'mini' | 'custom';
export type PowerRailsType = 'full' | 'none';

@customElement('ele-breadboard')
export class BreadboardElement extends LitElement {
  @property() type: BreadboardType = 'full';
  @property({ type: Number }) cols = 63;
  @property({ type: Array }) topRows: string[] = ['f', 'g', 'h', 'i', 'j'];
  @property({ type: Array }) bottomRows: string[] = ['a', 'b', 'c', 'd', 'e'];
  @property() powerRails: PowerRailsType = 'full';

  static styles = css`
    :host {
      display: block;
    }
    svg {
      display: block;
    }
    text {
      font-family: sans-serif;
      user-select: none;
    }
    .hole {
      transition: stroke 0.1s;
      cursor: pointer;
    }
    .hole:hover {
      stroke: #3b82f6;
      stroke-width: 2px;
    }
  `;

  updated(changedProperties: Map<string, any>) {
    if (changedProperties.has('type')) {
      this.applyTypeDefaults();
    }
  }

  private applyTypeDefaults() {
    switch (this.type) {
      case 'full':
        this.cols = 63;
        this.topRows = ['f', 'g', 'h', 'i', 'j'];
        this.bottomRows = ['a', 'b', 'c', 'd', 'e'];
        this.powerRails = 'full';
        break;
      case 'half':
        this.cols = 30;
        this.topRows = ['f', 'g', 'h', 'i', 'j'];
        this.bottomRows = ['a', 'b', 'c', 'd', 'e'];
        this.powerRails = 'full';
        break;
      case 'mini':
        this.cols = 17;
        this.topRows = ['a', 'b', 'c', 'd', 'e'];
        this.bottomRows = ['f', 'g', 'h', 'i', 'j'];
        this.powerRails = 'none';
        break;
    }
  }

  get pinInfo(): ElementPin[] {
    const spacing = 10;
    const border = 15;
    const centerGap = 20;
    const pins: ElementPin[] = [];
    let currentY = border;

    // ---------------- TOP POWER RAILS ----------------
    if (this.powerRails === 'full') {
      currentY += 10;
      // Holes are at currentY and currentY + spacing
      const topRailNegY = currentY;
      const topRailPosY = currentY + spacing;

      for (let i = 0; i < this.cols; i++) {
        const x = border + i * spacing;
        pins.push({ name: `minus_top_${i + 1}`, x, y: topRailNegY, number: 0, signals: [] });
        pins.push({ name: `plus_top_${i + 1}`, x, y: topRailPosY, number: 0, signals: [] });
      }
      currentY += 2 * spacing + 5;
    }

    // ---------------- TOP ROWS ----------------
    this.topRows.forEach((row, idx) => {
      const y = currentY + idx * spacing;
      for (let i = 0; i < this.cols; i++) {
        const x = border + i * spacing;
        pins.push({ name: `${i + 1}${row}`, x, y, number: 0, signals: [] });
      }
    });

    currentY += this.topRows.length * spacing + centerGap;

    // ---------------- BOTTOM ROWS ----------------
    this.bottomRows.forEach((row, idx) => {
      const y = currentY + idx * spacing;
      for (let i = 0; i < this.cols; i++) {
        const x = border + i * spacing;
        pins.push({ name: `${i + 1}${row}`, x, y, number: 0, signals: [] });
      }
    });

    currentY += this.bottomRows.length * spacing;

    // ---------------- BOTTOM POWER RAILS ----------------
    if (this.powerRails === 'full') {
      currentY += 15;
      // Holes are at currentY and currentY + spacing
      const bottomRailPosY = currentY;
      const bottomRailNegY = currentY + spacing;

      for (let i = 0; i < this.cols; i++) {
        const x = border + i * spacing;
        pins.push({ name: `plus_bot_${i + 1}`, x, y: bottomRailPosY, number: 0, signals: [] });
        pins.push({ name: `minus_bot_${i + 1}`, x, y: bottomRailNegY, number: 0, signals: [] });
      }
    }

    return pins;
  }

  render() {
    const spacing = 10;
    const border = 15;
    const centerGap = 20;
    const holeRadius = 2.5;

    const totalWidth = (this.cols - 1) * spacing + 2 * border;

    let currentY = border;
    let topRailNegY = 0;
    let topRailPosY = 0;
    let bottomRailPosY = 0;
    let bottomRailNegY = 0;

    const holes: any[] = [];
    const labels: any[] = [];

    // ---------------- TOP POWER RAILS ----------------
    if (this.powerRails === 'full') {
      currentY += 10;
      topRailNegY = currentY - 5;
      topRailPosY = currentY + spacing + 5;

      // Negative rail holes
      for (let i = 0; i < this.cols; i++) {
        holes.push(svg`
          <circle class="hole" cx=${border + i * spacing} cy=${currentY} r=${holeRadius} fill="#374151" />
        `);
      }

      // Positive rail holes
      for (let i = 0; i < this.cols; i++) {
        holes.push(svg`
          <circle class="hole" cx=${border + i * spacing} cy=${currentY + spacing} r=${holeRadius} fill="#374151" />
        `);
      }

      // Lines
      labels.push(svg`
        <line x1=${border - 10} y1=${topRailNegY} x2=${totalWidth - border + 10} y2=${topRailNegY} stroke="#3B82F6" stroke-width="2" />
        <line x1=${border - 10} y1=${topRailPosY} x2=${totalWidth - border + 10} y2=${topRailPosY} stroke="#EF4444" stroke-width="2" />
      `);

      // Labels
      labels.push(svg`
        <text x="5" y=${currentY + 2} font-size="8" fill="#3B82F6" font-weight="bold">-</text>
        <text x="5" y=${currentY + spacing + 2} font-size="8" fill="#EF4444" font-weight="bold">+</text>
        <text x=${totalWidth - 8} y=${currentY + 2} font-size="8" fill="#3B82F6" font-weight="bold">-</text>
        <text x=${totalWidth - 8} y=${currentY + spacing + 2} font-size="8" fill="#EF4444" font-weight="bold">+</text>
      `);

      currentY += 2 * spacing + 5;
    }

    // ---------------- TOP ROWS ----------------
    this.topRows.forEach((row, idx) => {
      for (let i = 0; i < this.cols; i++) {
        holes.push(svg`
          <circle class="hole" cx=${border + i * spacing} cy=${currentY + idx * spacing} r=${holeRadius} fill="#374151" />
        `);
      }
      labels.push(svg`
        <text x="2" y=${currentY + idx * spacing + 3} font-size="8" fill="#6B7280">${row}</text>
        <text x=${totalWidth - 8} y=${currentY + idx * spacing + 3} font-size="8" fill="#6B7280">${row}</text>
      `);
    });

    for (let i = 0; i < this.cols; i++) {
      if ((i + 1) % 5 === 0 || i === 0) {
        labels.push(svg`
          <text x=${border + i * spacing} y=${currentY - 5} text-anchor="middle" font-size="8" fill="#6B7280">${i + 1}</text>
        `);
      }
    }

    currentY += this.topRows.length * spacing + centerGap;

    // ---------------- BOTTOM ROWS ----------------
    this.bottomRows.forEach((row, idx) => {
      for (let i = 0; i < this.cols; i++) {
        holes.push(svg`
          <circle cx=${border + i * spacing} cy=${currentY + idx * spacing} r=${holeRadius} fill="#374151" />
        `);
      }
      labels.push(svg`
        <text x="2" y=${currentY + idx * spacing + 3} font-size="8" fill="#6B7280">${row}</text>
        <text x=${totalWidth - 8} y=${currentY + idx * spacing + 3} font-size="8" fill="#6B7280">${row}</text>
      `);
    });

    const bottomLabelY = currentY + this.bottomRows.length * spacing + 10;

    for (let i = 0; i < this.cols; i++) {
      if ((i + 1) % 5 === 0 || i === 0) {
        labels.push(svg`
          <text x=${border + i * spacing} y=${bottomLabelY} text-anchor="middle" font-size="8" fill="#6B7280">${i + 1}</text>
        `);
      }
    }

    currentY += this.bottomRows.length * spacing;

    // ---------------- BOTTOM POWER RAILS ----------------
    if (this.powerRails === 'full') {
      currentY += 15;
      bottomRailPosY = currentY - 5;
      bottomRailNegY = currentY + spacing + 5;

      // Positive rail holes
      for (let i = 0; i < this.cols; i++) {
        holes.push(svg`
          <circle cx=${border + i * spacing} cy=${currentY} r=${holeRadius} fill="#374151" />
        `);
      }

      // Negative rail holes
      for (let i = 0; i < this.cols; i++) {
        holes.push(svg`
          <circle cx=${border + i * spacing} cy=${currentY + spacing} r=${holeRadius} fill="#374151" />
        `);
      }

      // Lines
      labels.push(svg`
        <line x1=${border - 10} y1=${bottomRailPosY} x2=${totalWidth - border + 10} y2=${bottomRailPosY} stroke="#EF4444" stroke-width="2" />
        <line x1=${border - 10} y1=${bottomRailNegY} x2=${totalWidth - border + 10} y2=${bottomRailNegY} stroke="#3B82F6" stroke-width="2" />
      `);

      // Labels
      labels.push(svg`
        <text x="5" y=${currentY + 2} font-size="8" fill="#EF4444" font-weight="bold">+</text>
        <text x="5" y=${currentY + spacing + 2} font-size="8" fill="#3B82F6" font-weight="bold">-</text>
        <text x=${totalWidth - 8} y=${currentY + 2} font-size="8" fill="#EF4444" font-weight="bold">+</text>
        <text x=${totalWidth - 8} y=${currentY + spacing + 2} font-size="8" fill="#3B82F6" font-weight="bold">-</text>
      `);

      currentY += 2 * spacing + 10;
    } else {
      currentY += border;
    }

    const totalHeight = currentY;

    return html`
      <svg
        width="${totalWidth}px"
        height="${totalHeight}px"
        viewBox="0 0 ${totalWidth} ${totalHeight}"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="0" y="0" width=${totalWidth} height=${totalHeight} rx="8" fill="#F3F4F6" />
        <rect
          x="2"
          y="2"
          width=${totalWidth - 4}
          height=${totalHeight - 4}
          rx="6"
          fill="none"
          stroke="#3B82F6"
          stroke-width="1"
        />
        ${holes} ${labels}
      </svg>
    `;
  }
}
