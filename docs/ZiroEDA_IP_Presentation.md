---
marp: true
theme: default
paginate: true
backgroundColor: #fff
---

# ZiroEDA: AI-Assisted Deterministic Circuit Synthesis
## Technical Disclosure for Intellectual Property Evaluation
### Team ZiroEDA | Incubated at IIT Madras

---

## 1. Executive Summary

ZiroEDA is an AI-powered circuit design platform that transforms **natural language** into **complete, simulatable circuits**. Unlike existing circuit simulators that require manual component-by-component design, ZiroEDA enables users to describe their functional intent (e.g., *"build a line follower robot"*) and automatically generates the complete circuit, wiring, and firmware code.

The core innovation is a **Dual-Domain Separation Architecture** that solves the fundamental problem of applying AI to circuit design while maintaining deterministic, physically valid outputs.

---

## 2. The Technical Problem

### 2.1 Domain Context

ZiroEDA operates in the **circuit simulation and prototyping** domain, enabling users to design and simulate Arduino-based circuits with sensors, actuators, and displays—similar to existing platforms like Tinkercad Circuits, Wokwi, and Circuito.io.

---

### 2.2 Limitations of Existing Platforms

| Platform | User Workflow | Critical Limitation |
|---|---|---|
| **Tinkercad Circuits** | Manual drag-and-drop components, manual wiring | No AI assistance. User must know what to build. |
| **Wokwi** | Manual component selection, manual connections | No semantic understanding. No code generation. |
| **Circuito.io** | Guided component selection, auto-wiring | Limited to predefined templates. Cannot design novel circuits. |
| **ChatGPT / AI Assistants** | Text descriptions of circuits | Cannot produce executable simulations. Outputs are textual descriptions or unreliable schematics. |

---

### 2.3 The Core Unsolved Problem

> **No existing platform can reliably translate a high-level functional intent (e.g., *"design a smart plant watering system"*) into a complete, physically valid, simulatable circuit design with working firmware code.**

---

### 2.4 Why AI-Only Approaches Fail

When Large Language Models (LLMs) are tasked with generating circuit designs, they produce **non-deterministic outputs**:
- Component positions overlap or are placed illogically.
- Connection netlists reference invalid or non-existent pins.
- Generated designs cannot be directly simulated—they require manual correction.

---

## 3. Core Inventive Concept: Dual-Domain Separation

### 3.1 The Insight

Circuit design requires two fundamentally different types of reasoning:

| Domain | Nature | Example |
|---|---|---|
| **Semantic** | *What* to build | "I need an LED, a current-limiting resistor, and a button" |
| **Physical** | *How* to build it | "The resistor goes at X=280, Y=120; LED at X=350, Y=120" |

**Key Observation:** AI (LLMs) excels at semantic reasoning but fails at physical/spatial reasoning.

---

### 3.2 The Invention

ZiroEDA introduces a strict separation between these domains:

```mermaid
graph LR
    subgraph Input["📥 INPUT"]
        U["User Request<br/>(Natural Language)"]
    end

    subgraph Semantic["🧠 SEMANTIC DOMAIN<br/>(AI Agent)"]
        A1["Intent<br/>Interpretation"]
        A2["Component<br/>Selection"]
        A3["Logical<br/>Netlist"]
        A1 --> A2 --> A3
    end

    subgraph Physical["⚙️ PHYSICAL DOMAIN<br/>(Deterministic Algorithms)"]
        B1["Topology<br/>Analysis"]
        B2["Pin-Aware<br/>Placement"]
        B3["Wire<br/>Optimization"]
        B1 --> B2 --> B3
    end

    subgraph Output["📤 OUTPUT"]
        C["Complete Circuit<br/>+ Firmware Code"]
        D["Simulation<br/>Validation"]
        C --> D
    end

    U --> Semantic
    Semantic -->|"Coordinate-Free<br/>Netlist"| Physical
    Physical --> Output
```

---

**The AI is explicitly restricted from generating spatial information.** All physical realization is handled by deterministic algorithms that guarantee valid outputs.

---

## 4. System Architecture

### 4.1 High-Level Flow

```mermaid
graph LR
    subgraph PhaseA["Phase A: Semantic"]
        AI["AI Agent<br/>─────────<br/>Interprets intent<br/>Selects components<br/>Defines connections"]
    end

    subgraph PhaseB["Phase B: Physical"]
        Layout["Placement<br/>Engine"]
        Wire["Wiring<br/>Optimizer"]
        Layout --> Wire
    end

    subgraph PhaseC["Phase C: Validation"]
        Sim["Simulation<br/>Engine"]
        Result["Circuit +<br/>Firmware"]
        Sim --> Result
    end

    User["User Request"] --> AI
    AI -->|"Logical Netlist"| Layout
    Wire --> Sim
```

---

### 4.2 Phase A: Semantic Processing (AI Agent)

| Input | Output |
|---|---|
| Natural language description + Current circuit state | Logical netlist: Components, Connections, Firmware Code |

**What the AI produces:**
```
Components: LED, Resistor (220Ω), Arduino
Connections: Arduino Pin 13 → Resistor → LED → Ground
Firmware: digitalWrite(13, HIGH); // Blink LED
```

**What the AI does NOT produce:**
- X/Y coordinates
- Wire routing paths
- Physical dimensions

---

### 4.3 Phase B: Physical Realization (Deterministic Algorithms)

**Placement Engine:**
- Analyzes connection topology
- Places components at Y-coordinates aligned with their connected pins on the microcontroller
- Preserves existing component positions when new components are added ("Mental Map Preservation")

**Wiring Optimizer:**
- For symmetric components (resistors, buttons), evaluates both pin assignments
- Selects the assignment that minimizes total wire length
- Reduces wire crossings automatically

---

### 4.4 Phase C: Validation (Simulation Engine)

- Compiles and executes the generated Arduino firmware
- Simulates component behavior (LEDs light up, sensors report values, displays show text)
- Provides real-time feedback to the user

---

## 5. Patentable Claims

### 5.1 Primary Claims

| # | Claim Summary |
|---|---|
| **1** | **Dual-Domain Architecture:** A method for AI-assisted circuit design where the AI generates coordinate-free logical netlists and deterministic algorithms handle all physical realization, eliminating spatial hallucination. |
| **2** | **Incremental Layout with Mental Map Preservation:** An algorithm for circuit component placement that adds new components to optimal positions without moving existing components, preserving the user's spatial understanding. |

---

### 5.1 Primary Claims (continued)

| # | Claim Summary |
|---|---|
| **3** | **Automatic Pin Optimization for Symmetric Components:** A method that automatically reassigns pins on non-polarized components (resistors, buttons) to minimize total wire length and reduce wire crossings. |
| **4** | **Integrated AI-to-Simulation Pipeline:** A system that transforms natural language input into a complete, executable circuit simulation including generated firmware code, in a single automated workflow. |

---

### 5.2 Secondary Claims

| # | Claim Summary |
|---|---|
| **5** | Pin-aware component placement based on microcontroller pin topology. |
| **6** | Automatic firmware code generation that matches the generated circuit connections. |

---

## 6. Inventive Step Analysis

### 6.1 Why This Is Non-Obvious

**Naive Approach 1:** Let AI generate complete circuits (components + positions + wiring)
- **Result:** Non-deterministic, overlapping components, invalid connections
- **Why it fails:** LLMs cannot reliably perform spatial reasoning

**Naive Approach 2:** Use AI to describe circuits, manually recreate in simulator
- **Result:** No automation benefit; defeats the purpose
- **Why it fails:** Requires human translation step

---

### 6.1 Why This Is Non-Obvious (continued)

**ZiroEDA's Non-Obvious Solution:**
- Recognize that semantic and physical domains require different computational approaches
- Explicitly constrain AI to semantic-only output
- Create a strict interface between AI output and deterministic physical realization
- Integrate simulation as a validation gate

This architecture is **counter-intuitive** because the natural impulse is to "make AI smarter" rather than "make AI narrower."

---

### 6.2 Prior Art Differentiation

| Capability | Tinkercad | Wokwi | Circuito.io | ChatGPT | **ZiroEDA** |
|---|---|---|---|---|---|
| Natural language input | ❌ | ❌ | ❌ | ✅ | ✅ |
| Executable simulation | ✅ | ✅ | ✅ | ❌ | ✅ |
| Automatic wiring | ❌ | ❌ | ⚠️ Templates only | ❌ | ✅ |
| Auto firmware generation | ❌ | ❌ | ⚠️ Templates only | ⚠️ Text only | ✅ |
| Novel circuit design | ✅ Manual | ✅ Manual | ❌ | ⚠️ Unreliable | ✅ |
| Incremental editing | ⚠️ Manual | ⚠️ Manual | ❌ | ❌ | ✅ |

---

## 7. Implementation Status

### Currently Implemented

| Feature | Status |
|---|---|
| Coordinate-free AI netlist generation | ✅ |
| Deterministic placement engine | ✅ |
| Pin optimization (resistors, buttons) | ✅ |
| Automatic firmware code generation | ✅ |
| Browser-based circuit simulation | ✅ |
| Incremental circuit modification | ✅ |

---

### Under Implementation

- Hierarchical reusable circuit blocks
- Automatic supporting component synthesis
- Hardware description language layer

---

## 8. Conclusion

ZiroEDA introduces a **novel architectural approach** for applying AI to circuit design. By recognizing that semantic intent and physical realization require fundamentally different computational models, and by creating a strict separation between them, ZiroEDA achieves reliable, deterministic circuit synthesis from natural language—a capability not present in any existing platform.

The Dual-Domain Separation Architecture, combined with the Mental Map Preservation algorithm and Automatic Pin Optimization, constitute a patentable intellectual property portfolio with clear differentiation from prior art.

---

## Appendix: Visual Summary

```mermaid
graph LR
    A["User Intent"] --> B{"How to realize?"}
    B -->|"Prior Art"| C["Manual design<br/>❌ Time-consuming"]
    B -->|"ZiroEDA"| D["AI: Semantic<br/>Algo: Physical<br/>✅ Automated"]
```

---

# Thank You

**Team ZiroEDA**
Incubated at IIT Madras

*Questions?*
