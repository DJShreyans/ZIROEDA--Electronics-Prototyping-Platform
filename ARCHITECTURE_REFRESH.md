# ZiroEDA: Next-Gen Simulator Architecture Plan

## 1. Executive Summary
We are refactoring the ZiroEDA simulator from a monolithic, tailored system into a **modular, "Hybrid Island" engine**. This architecture brings professional-grade features (Multi-MCU, Mixed-Mode Analog/Digital) while maintaining web-based performance.

---

## 2. Current Architecture (The "Old Way")
*   **Structure**: Flat file list in `packages/components/src`.
*   **Coupling**: Visuals (`LitElement`) and Logic are loosely connected via a massive central map (`ComponentMappings.ts`).
*   **Simulation Engine**:
    *   Monolithic `Simulator.ts` class.
    *   Hardcoded slots for specific complex components (e.g., `public lcd: HD44780`).
    *   **Limitation**: Adding a new sensor requires modifying the core engine.
    *   **Analog**: Basic "Voltage propagation" (Input = Output). No true solving of Kirchhoff's laws (e.g., Voltage Dividers, RC charging).
    *   **Multi-MCU**: Not supported fundamentally.

## 3. New Architecture (The "Hybrid Island Engine")

### 3.1. Directory Structure (Decoupling)
Every component becomes a self-contained module.
```
packages/components/src/
├── resistor/
│   ├── index.ts             (Exports)
│   ├── resistor.element.ts  (Visuals / UI / Inputs)
│   ├── resistor.sim.ts      (Simulation Logic / Math Model)
│   └── resistor.stories.ts  (Documentation)
├── lcd1602/
│   ├── ...
```

### 3.2. Simulation Engine Design
The simulator will no longer "know" about specific components. It will manage a generic graph of **Nodes** and **Components**.

#### A. The Digital Plane (The "Fast Lane")
*   **Role**: Handles Logic Gates, MCUs, Communications (UART/I2C), and Switches.
*   **Method**: Discrete Event Simulation.
*   **State**: Nets are Logic High (5V), Low (0V), or Floating (Z).
*   **Performance**: Extremely fast (Millions of ops/sec).

#### B. The Analog Islands (The "Physics Lane")
*   **Role**: Handles Resistors, Capacitors, LEDs, Batteries, 555 Timers.
*   **Method**: **Modified Nodal Analysis (MNA)** with Transient Analysis (Time-stepping).
*   **Optimization**:
    *   **Island Detection**: The engine scans the circuit. If it finds a cluster of passive components (e.g., `Bat -> Res -> Cap -> GND`), it groups them into an "Island".
    *   **Isolation**: We solve the matrix *only* for that Island. The rest of the digital circuit runs fast.
    *   **Interaction**:
        *   Digital Output Pin -> Voltage Source for Analog Island.
        *   Analog Node Voltage -> ADC Input for Digital MCU.

### 3.3. Multi-MCU Support
*   **Concept**: Treating the MCU as just another "Component" with inputs/outputs and internal state.
*   **Execution**:
    *   The Main Loop iterates through a list of `cpu_runners` (e.g., `Arduino1`, `Arduino2`).
    *   Round-Robin execution: Update CPU A (1000 cycles) -> Update CPU B (1000 cycles).
    *   **Synchronization**: Shared "Nets" ensure CPU A's TX pin instantly affects CPU B's RX pin.

## 4. Implementation Roadmap

### Phase 1: Structural Refactor (The Migration)
*   **Goal**: Move all 40+ components into their own named folders.
*   **Action**: Create standard folder structure.
*   **Outcome**: Cleaner codebase, ready for modular logic injection.

### Phase 2: The Simulation Contract
*   **Goal**: Define the Interface that all components must adhere to.
*   **Interface Definition**:
    ```typescript
    export interface ISimulationComponent {
      // Configuration
      type: 'digital' | 'analog' | 'hybrid';
      pins: Record<string, PinDefinition>;
      
      // The "Brain"
      update(state: SimulationState, time: number): void;
      
      // For Analog Parts
      getCircuitModel(): CircuitModel; // e.g. "I am a 220 ohm resistor between node A and B"
    }
    ```

### Phase 3: Core Engine Rewrite
*   **Goal**: Replace `Simulator.ts` hardcoded properties with a generic `Map<string, ISimulationComponent>`.
*   **Action**: Implement the `Island Manager` to detect analog clusters.

### Phase 4: Analog Solver Integration
*   **Goal**: Implement a lightweight Linear MNA Solver (or adapt `AnalogBridge`).
*   **Outcome**: Functioning RC circuits, authentic LED dimming, and Oscilloscope support.

---

## 5. Pros & Cons
*   **Pros**:
    *   **Scalability**: Community can add components by adding files, without touching the engine.
    *   **Realism**: Supports RC filters, audio synthesizers, 555 timers.
    *   **Performance**: "Islands" approach keeps simple digital circuits fast.
*   **Cons**:
    *   **Complexity**: The engine logic becomes significantly more complex (Matrix solving).
    *   **Migration Effort**: Moving hundreds of files and updating imports is a heavy lift.

## 6. Verdict
This architecture puts ZiroEDA on par with **Proteus** and **Tinkercad** in terms of capability, while maintaining the accessibility of **Wokwi**.
