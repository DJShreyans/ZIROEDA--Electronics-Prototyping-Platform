/**
 * @file MNASolver.ts
 * @description
 * Modified Nodal Analysis (MNA) solver for analog circuit simulation.
 * 
 * MNA solves DC circuits by building a system of linear equations:
 * [G  B] [v]   [i]
 * [C  D] [j] = [e]
 * 
 * Where:
 * - G: Conductance matrix (nxn for n nodes)
 * - B, C: Voltage source coupling matrices
 * - D: Zero matrix (for ideal voltage sources)
 * - v: Unknown node voltages
 * - j: Unknown branch currents through voltage sources
 * - i: Known current source injections
 * - e: Known voltage source values
 * 
 * IMPORTANT: Ground (node 0) is the REFERENCE and is NOT included in the matrix.
 * All non-ground nodes are indexed starting from 0 in the matrix.
 */

/**
 * Component stamp types supported by the solver
 */
export interface ComponentStamp {
    type: 'resistor' | 'voltage_source' | 'current_source' | 'diode' | 'led' |
    'mcu_output' | 'mcu_input' | 'mcu_pullup' | 'capacitor' | 'inductor';
    id?: string;
    node1?: string;
    node2?: string;
    nodePlus?: string;
    nodeMinus?: string;
    node?: string;
    anode?: string;
    cathode?: string;
    value?: number;
    resistance?: number;
    vcc?: number;
    color?: string;
}

/**
 * MNA Circuit Solver
 */
export class MNASolver {
    // Ground is represented as -1 (excluded from matrix)
    private readonly GROUND_NODE = -1;

    // Node name -> matrix index (0, 1, 2, ...)
    // Ground is NOT stored here - it's implicitly -1
    private nodeMap: Map<string, number> = new Map();
    private nodeCount: number = 0; // Number of NON-GROUND nodes

    // Voltage source tracking
    private vsourceMap: Map<string, number> = new Map();
    private vsourceCount: number = 0;

    // Matrix and solution
    private matrix: number[][] = [];
    private rhs: number[] = [];
    private solution: number[] = [];
    private size: number = 0;

    constructor() {
        this.reset();
    }

    /**
     * Reset the solver for a new circuit
     */
    reset(): void {
        this.nodeMap = new Map();
        this.nodeCount = 0; // No non-ground nodes yet
        this.vsourceCount = 0;
        this.vsourceMap = new Map();
        this.matrix = [];
        this.rhs = [];
        this.solution = [];
    }

    /**
     * Get or create a node index for a given node name
     * Returns -1 for ground, otherwise returns 0, 1, 2, ...
     */
    getNodeIndex(nodeName: string): number {
        // Ground node - do NOT add to matrix
        if (nodeName === 'GND' || nodeName === '0' || nodeName === 'gnd') {
            return this.GROUND_NODE;
        }

        if (!this.nodeMap.has(nodeName)) {
            this.nodeMap.set(nodeName, this.nodeCount);
            this.nodeCount++;
        }

        return this.nodeMap.get(nodeName)!;
    }

    /**
     * Pre-register a voltage source to count it for matrix sizing
     */
    registerVoltageSource(sourceId: string): void {
        if (!this.vsourceMap.has(sourceId)) {
            this.vsourceMap.set(sourceId, this.vsourceCount);
            this.vsourceCount++;
        }
    }

    /**
     * Get the total matrix size (non-ground nodes + voltage sources)
     */
    private getMatrixSize(): number {
        return this.nodeCount + this.vsourceCount;
    }

    /**
     * Initialize the matrix and RHS vector
     */
    private initializeMatrix(): void {
        this.size = this.getMatrixSize();

        if (this.size === 0) {
            console.warn('[MNA] Matrix size is 0 - no nodes to solve');
            return;
        }

        this.matrix = Array(this.size).fill(null).map(() => Array(this.size).fill(0));
        this.rhs = Array(this.size).fill(0);
        this.solution = Array(this.size).fill(0);

        console.log(`[MNA] Initialized ${this.size}x${this.size} matrix (${this.nodeCount} nodes, ${this.vsourceCount} vsources)`);
    }

    /**
     * Stamp a resistor into the MNA matrix
     * Resistor between node1 and node2 with resistance R
     */
    stampResistor(node1: string, node2: string, resistance: number): void {
        if (resistance <= 0) {
            console.warn(`[MNA] Invalid resistance ${resistance}, using 1Ω`);
            resistance = 1;
        }

        const n1 = this.getNodeIndex(node1);
        const n2 = this.getNodeIndex(node2);
        const g = 1 / resistance; // Conductance

        // Conductance stamp pattern (only for non-ground nodes):
        if (n1 !== this.GROUND_NODE) {
            this.matrix[n1][n1] += g;
            if (n2 !== this.GROUND_NODE) {
                this.matrix[n1][n2] -= g;
            }
        }
        if (n2 !== this.GROUND_NODE) {
            this.matrix[n2][n2] += g;
            if (n1 !== this.GROUND_NODE) {
                this.matrix[n2][n1] -= g;
            }
        }
    }

    /**
     * Stamp a voltage source into the MNA matrix
     * Voltage source from nodeMinus (negative) to nodePlus (positive)
     * Returns the branch current variable index
     */
    stampVoltageSource(nodePlus: string, nodeMinus: string, voltage: number, sourceId: string): number {
        const nPlus = this.getNodeIndex(nodePlus);
        const nMinus = this.getNodeIndex(nodeMinus);

        // Get or create voltage source index
        if (!this.vsourceMap.has(sourceId)) {
            this.vsourceMap.set(sourceId, this.vsourceCount);
            this.vsourceCount++;
        }
        const vsIdx = this.vsourceMap.get(sourceId)!;
        const branchIdx = this.nodeCount + vsIdx; // Index in the matrix for this vsource

        // Voltage source stamps:
        // The equation is: V(nPlus) - V(nMinus) = voltage
        // We also need to add the current to KCL equations

        if (nPlus !== this.GROUND_NODE) {
            this.matrix[nPlus][branchIdx] += 1;
            this.matrix[branchIdx][nPlus] += 1;
        }
        if (nMinus !== this.GROUND_NODE) {
            this.matrix[nMinus][branchIdx] -= 1;
            this.matrix[branchIdx][nMinus] -= 1;
        }

        this.rhs[branchIdx] = voltage;

        return branchIdx;
    }

    /**
     * Stamp a current source into the MNA matrix
     * Current flows FROM nodeMinus TO nodePlus
     */
    stampCurrentSource(nodePlus: string, nodeMinus: string, current: number): void {
        const nPlus = this.getNodeIndex(nodePlus);
        const nMinus = this.getNodeIndex(nodeMinus);

        if (nPlus !== this.GROUND_NODE) {
            this.rhs[nPlus] += current;
        }
        if (nMinus !== this.GROUND_NODE) {
            this.rhs[nMinus] -= current;
        }
    }

    /**
     * Stamp a diode/LED (piecewise linear model)
     * Diode from anode to cathode
     * Simple model: forward voltage drop when conducting
     */
    stampDiode(anode: string, cathode: string, forwardVoltage: number = 2.0, diodeId: string): void {
        const nAnode = this.getNodeIndex(anode);
        const nCathode = this.getNodeIndex(cathode);

        // Create internal node for diode model
        const internalNode = `${diodeId}_internal`;
        const nInternal = this.getNodeIndex(internalNode);

        // Model: Anode --[Voltage source Vf]--> Internal --[Small R]--> Cathode
        // Voltage source: V(internal) - V(cathode) = Vf
        this.stampVoltageSource(internalNode, cathode, forwardVoltage, diodeId);

        // Small series resistance (represents dynamic resistance)
        this.stampResistor(anode, internalNode, 10); // 10Ω dynamic resistance
    }

    /**
     * Stamp an MCU output pin
     * Models as voltage source with output resistance
     */
    stampMcuOutput(node: string, voltage: number, outputResistance: number, pinId: string): void {
        // MCU output is a voltage source with series resistance
        // VCC --[Vsource]--> internal --[R_out]--> pin node
        const internalNode = `${pinId}_internal`;
        const nInternal = this.getNodeIndex(internalNode);
        const nNode = this.getNodeIndex(node);

        // Voltage source from GND to internal
        this.stampVoltageSource(internalNode, 'GND', voltage, pinId);

        // Output resistance
        this.stampResistor(internalNode, node, outputResistance);
    }

    /**
     * Stamp an MCU input pin (high impedance to ground)
     */
    stampMcuInput(node: string, inputResistance: number): void {
        // Input is just a high resistance to ground
        this.stampResistor(node, 'GND', inputResistance);
    }

    /**
     * Stamp an MCU pullup resistor
     */
    stampMcuPullup(node: string, vcc: number, pullupResistance: number, pinId: string): void {
        // Pullup is Vcc through resistance
        // Need a voltage source for Vcc, then resistor to the pin
        const vccNode = `${pinId}_vcc`;
        this.stampVoltageSource(vccNode, 'GND', vcc, `${pinId}_vcc_src`);
        this.stampResistor(vccNode, node, pullupResistance);
    }

    /**
     * Prepare the matrix for solving (must be called after all nodes are registered)
     */
    prepare(): void {
        this.initializeMatrix();
    }

    /**
     * Apply all stamps from a list of component stamps
     */
    applyStamps(stamps: ComponentStamp[]): void {
        for (const stamp of stamps) {
            switch (stamp.type) {
                case 'resistor':
                    if (stamp.node1 && stamp.node2 && stamp.value) {
                        this.stampResistor(stamp.node1, stamp.node2, stamp.value);
                    }
                    break;

                case 'voltage_source':
                    if (stamp.nodePlus && stamp.nodeMinus && stamp.value !== undefined && stamp.id) {
                        this.stampVoltageSource(stamp.nodePlus, stamp.nodeMinus, stamp.value, stamp.id);
                    }
                    break;

                case 'current_source':
                    if (stamp.nodePlus && stamp.nodeMinus && stamp.value !== undefined) {
                        this.stampCurrentSource(stamp.nodePlus, stamp.nodeMinus, stamp.value);
                    }
                    break;

                case 'led':
                case 'diode':
                    if (stamp.anode && stamp.cathode && stamp.id) {
                        const vf = stamp.type === 'led' ? this.getLedForwardVoltage(stamp.color) : 0.7;
                        this.stampDiode(stamp.anode, stamp.cathode, vf, stamp.id);
                    }
                    break;

                case 'mcu_output':
                    if (stamp.node && stamp.value !== undefined && stamp.id) {
                        const resistance = stamp.resistance || 25;
                        this.stampMcuOutput(stamp.node, stamp.value, resistance, stamp.id);
                    }
                    break;

                case 'mcu_input':
                    if (stamp.node) {
                        const resistance = stamp.resistance || 10e6;
                        this.stampMcuInput(stamp.node, resistance);
                    }
                    break;

                case 'mcu_pullup':
                    if (stamp.node && stamp.id) {
                        const vcc = stamp.vcc || 5.0;
                        const resistance = stamp.resistance || 20000;
                        this.stampMcuPullup(stamp.node, vcc, resistance, stamp.id);
                    }
                    break;
            }
        }
    }

    /**
     * Get LED forward voltage based on color
     */
    private getLedForwardVoltage(color?: string): number {
        const colorMap: Record<string, number> = {
            'red': 1.8,
            'orange': 2.0,
            'yellow': 2.1,
            'green': 2.2,
            'blue': 3.2,
            'white': 3.2,
            'purple': 3.0,
            'pink': 2.0
        };
        return colorMap[color?.toLowerCase() || 'red'] || 2.0;
    }

    /**
     * Solve the linear system using Gaussian elimination with partial pivoting
     */
    solve(): boolean {
        if (this.size === 0) {
            console.warn('[MNA] No equations to solve');
            return false;
        }

        // Create working copies
        const A = this.matrix.map(row => [...row]);
        const b = [...this.rhs];
        const n = this.size;

        // Debug: print matrix
        console.log('[MNA] Matrix before solve:');
        for (let i = 0; i < Math.min(n, 5); i++) {
            console.log(`  Row ${i}: [${A[i].slice(0, 5).map(v => v.toFixed(4)).join(', ')}${n > 5 ? '...' : ''}] = ${b[i].toFixed(4)}`);
        }

        // Gaussian elimination with partial pivoting
        for (let col = 0; col < n; col++) {
            // Find pivot
            let maxRow = col;
            let maxVal = Math.abs(A[col][col]);

            for (let row = col + 1; row < n; row++) {
                if (Math.abs(A[row][col]) > maxVal) {
                    maxVal = Math.abs(A[row][col]);
                    maxRow = row;
                }
            }

            // Check for singular matrix
            if (maxVal < 1e-12) {
                console.error(`[MNA] Matrix is singular at column ${col}`);
                // Print which node this corresponds to
                for (const [name, idx] of this.nodeMap) {
                    if (idx === col) {
                        console.error(`[MNA] Singular column corresponds to node: ${name}`);
                    }
                }
                return false;
            }

            // Swap rows
            if (maxRow !== col) {
                [A[col], A[maxRow]] = [A[maxRow], A[col]];
                [b[col], b[maxRow]] = [b[maxRow], b[col]];
            }

            // Eliminate
            for (let row = col + 1; row < n; row++) {
                const factor = A[row][col] / A[col][col];
                for (let j = col; j < n; j++) {
                    A[row][j] -= factor * A[col][j];
                }
                b[row] -= factor * b[col];
            }
        }

        // Back substitution
        for (let i = n - 1; i >= 0; i--) {
            let sum = b[i];
            for (let j = i + 1; j < n; j++) {
                sum -= A[i][j] * this.solution[j];
            }
            this.solution[i] = sum / A[i][i];
        }

        console.log('[MNA] Solution:', this.solution.map(v => v.toFixed(4)));
        return true;
    }

    /**
     * Get the voltage at a node after solving
     */
    getNodeVoltage(nodeName: string): number {
        if (nodeName === 'GND' || nodeName === '0' || nodeName === 'gnd') {
            return 0; // Ground is always 0V
        }

        const idx = this.nodeMap.get(nodeName);
        if (idx === undefined) {
            console.warn(`[MNA] Unknown node: ${nodeName}`);
            return 0;
        }

        return this.solution[idx] || 0;
    }

    /**
     * Get the current through a voltage source
     */
    getVoltageSourceCurrent(sourceId: string): number {
        const vsIdx = this.vsourceMap.get(sourceId);
        if (vsIdx === undefined) {
            console.warn(`[MNA] Unknown voltage source: ${sourceId}`);
            return 0;
        }

        const branchIdx = this.nodeCount + vsIdx;
        return this.solution[branchIdx] || 0;
    }

    /**
     * Debug: Print the matrix state
     */
    printMatrix(): void {
        console.log('[MNA] === Matrix State ===');
        console.log(`Size: ${this.size} (${this.nodeCount} nodes, ${this.vsourceCount} vsources)`);

        console.log('Nodes:');
        for (const [name, idx] of this.nodeMap) {
            console.log(`  ${name} -> ${idx}`);
        }

        console.log('Voltage Sources:');
        for (const [name, idx] of this.vsourceMap) {
            console.log(`  ${name} -> row ${this.nodeCount + idx}`);
        }

        console.log('Matrix:');
        for (let i = 0; i < this.size; i++) {
            console.log(`  [${this.matrix[i].map(v => v.toFixed(2).padStart(8)).join(', ')}] | ${this.rhs[i].toFixed(2)}`);
        }
    }
}
