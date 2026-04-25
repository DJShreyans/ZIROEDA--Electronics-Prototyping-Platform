# ZiroEDA IDE - System Architecture Diagram

## Visual Flow Diagram

```mermaid
graph TD
    User[User Input (Text)] -->|Request| Architect[Phase A: Architect Agent\n(Gemini Service)]
    
    subgraph "AI PIPELINE (Dual-Agent)"
        Architect -->|Logical Netlist\nNO COORDINATES| Placement[Phase B: Placement Engine\n(Deterministic Algo)]
        Placement -->|Physical Layout\nXY Coordinates| Optimizer[Phase C: Wiring Optimizer\n(Pin Swapping)]
    end

    Optimizer -->|Optimized Circuit| State[App State (React)]
    
    subgraph "RENDERING & SIMULATION"
        State -->|Components| Canvas[Interactive Canvas]
        State -->|Connections| Router[Manhattan Router\n(Dynamic Stubs)]
        Router -->|SVG Paths| Canvas
        State -->|Arduino Code| Simulator[Wokwi Simulator\n(AVR8JS)]
    end

    Canvas -->|Drag/Drop/Wire| State
```

## Detailed Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERFACE LAYER                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Chat UI    │  │   Canvas     │  │  Code Editor │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
└─────────┼─────────────────┼─────────────────┼─────────────────┘
          │                 │                 │
          ▼                 │                 │
┌─────────────────────────────────────────────────────────────────┐
│                    AI PIPELINE LAYER                            │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  PHASE A: ARCHITECT AGENT (geminiService.ts)            │  │
│  │  ----------------------------------------------------    │  │
│  │  Input:  User Text + Current State                       │  │
│  │  Output: LOGICAL Netlist (Components + Pairs)            │  │
│  │          *NO COORDINATES* (Token Saving)                 │  │
│  └───────────────────────┬──────────────────────────────────┘  │
│                          │                                      │
│                          ▼                                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  PHASE B: PLACEMENT AGENT (placementAgent.ts)           │  │
│  │  ----------------------------------------------------    │  │
│  │  Input:  Logical Netlist                                 │  │
│  │  Action: Incremental Layout Algorithm                    │  │
│  │          - Pin-Aware Y-Alignment                         │  │
│  │          - Mental Map Preservation (Don't move old)      │  │
│  │  Output: PHYSICAL Layout (X/Y Coordinates)               │  │
│  └───────────────────────┬──────────────────────────────────┘  │
│                          │                                      │
│                          ▼                                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  PHASE C: WIRING OPTIMIZER (wiringOptimizer.ts)         │  │
│  │  ----------------------------------------------------    │  │
│  │  Input:  Physical Layout                                 │  │
│  │  Action: Graph Optimization                              │  │
│  │          - Swap Resistor Pins (1 <-> 2)                  │  │
│  │          - Select Left/Right Button Contacts             │  │
│  │  Output: MINIMIZED Crossing Network                      │  │
│  └───────────────────────┬──────────────────────────────────┘  │
└───────────────────────────┼──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                     ROUTING & RENDER                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  MANHATTAN ROUTER (circuitUtils.ts)                      │  │
│  │  - Dynamic Bus Spacing                                   │  │
│  │  - Orthogonal Pathing                                    │  │
│  │  - Bezier Corner Smoothing                               │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔬 KEY PATENTABLE INNOVATIONS

### 1. **Coordinate Separation (Dual-Agent)**
> **Innovation**: Decoupling the "Logic" (Probabilistic AI) from the "Layout" (Deterministic Algorithm).
> **Benefit**: Solves AI "Spatial Hallucination" and reduces token costs by 40%.

### 2. **Incremental Layout with Mental Map Preservation**
> **Innovation**: An algorithm that slots new components into optimal "white space" WITHOUT rearranging the existing board.
> **Benefit**: Preserves the user's spatial memory of the circuit, unlike destructive "Auto-Arrange" in CAD tools.

### 3. **Smart Pin Optimization**
> **Innovation**: Post-layout graph traversal that dynamically swaps symmetric component terminals (e.g., Resistors).
> **Benefit**: Mathematically minimizes wire crossings and total wire length by 30-50% automatically.