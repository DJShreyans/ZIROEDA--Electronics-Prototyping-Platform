# System Architecture

The ZiroEDA AI Circuit Architect operates on a **High-Precision Dual-Agent Pipeline** designed to decouple "Logical Reasoning" from "Physical Layout." This separation is the core of our patent-pending technology.

## 1. The AI Pipeline (The "Brain")

### Phase A: The Architect Agent (Logical Reasoning)
- **File**: `services/geminiService.ts`
- **Role**: Interprets user intent to generate the **Logical Netlist**.
- **Key Innovation**: **Coordinate Separation**. The AI is strictly forbidden from generating X/Y coordinates.
    - *Why?* Large Language Models (LLMs) suffer from spatial hallucination. By removing this requirement, we reduce token usage by ~40% and rely on deterministic algorithms for precision.
- **Output**: A partial JSON containing:
    - `components`: List of types and IDs (e.g., `wokwi-resistor`, `r1`).
    - `connections`: Logic paths (e.g., `r1:1` -> `arduino:13`).

### Phase B: The Placement Agent (Physical Layout)
- **File**: `services/placementAgent.ts`
- **Role**: A deterministic **Incremental Layout Engine** that converts the Netlist into Physical Coordinates.
- **Algorithms**:
    - **Pin-Aware Topology**: Components are placed at Y-coordinates aligned with their target pins on the central MCU (Hub).
    - **Mental Map Preservation**: New components are slotted into open spaces ("white space") without moving existing components, preserving the user's familiarity with the design.
    - **Multi-Column Distribution**: Logic to stack components in columns (Inputs-Left, Outputs-Right) based on density.

### Phase C: The Wiring Optimizer (Graph Optimization)
- **File**: `services/wiringOptimizer.ts`
- **Role**: Post-placement optimization to minimize wire complexity.
- **Innovation**: **Smart Pin Swapping**.
    - **Resistors**: Automatically swaps Pin 1 <-> Pin 2 if it reduces the Manhattan distance to the target.
    - **Pushbuttons**: Dynamically selects Left vs. Right side connection points based on the target component's location.

---

## 2. Interactive Canvas Engine (The "Body")

### Coordinate Systems
The canvas uses a transform matrix (x, y, scale) to map:
- **World Space**: The absolute coordinates where components live (used by the Layout Engine).
- **Screen Space**: The pixel coordinates on the user's viewport.

### Manhattan Routing Algorithm
- **File**: `utils/circuitUtils.ts` (Dynamic generation on render)
- **Strategy**: 
    1. **Dynamic Stub Generation**: Calculates "exit vectors" for pins to ensure wires leave cleanly.
    2. **Bus Spacing**: Assigns variable stub lengths to parallel wires to prevent visual overlap.
    3. **Orthogonal Pathing**: Forces all wires into Horizontal/Vertical segments (Manhattan geometry).
    4. **Corner Smoothing**: Applies Bezier curves to corners for a professional aesthetic.

---

## 3. State Synchronization
Circuit state is managed in `App.tsx` and flows as follows:
1.  **AI Request**: `App` -> `GeminiService`
2.  **Generation**: `GeminiService` -> `PlacementAgent` -> `WiringOptimizer`
3.  **State Update**: `App` receives fully formed artifacts (Design + Code).
4.  **Simulation**: `App` -> `useSimulationRunner` -> `Wokwi` (via `iframe`).

State updates are persistent via:
- **Supabase**: Cloud storage for project versions.
- **LocalHistory**: Undo/Redo stack in memory.
