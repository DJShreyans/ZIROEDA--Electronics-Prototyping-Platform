# Analog Simulation Engine (MNA Solver)

## Overview

This module provides a Modified Nodal Analysis (MNA) solver for real analog circuit simulation.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Analog Engine Stack                       │
├─────────────────────────────────────────────────────────────┤
│  AnalogBridge (core/)     ←── Integration layer             │
│       ↓                                                      │
│  AnalogEngine (analog/)   ←── High-level simulation         │
│       ↓                                                      │
│  CircuitGraph (analog/)   ←── Netlist & stamp generation    │
│       ↓                                                      │
│  MNASolver (analog/)      ←── Matrix solver (Gauss elim)    │
└─────────────────────────────────────────────────────────────┘
```

## Key Features

1. **Only Simulates Connected Pins**: Arduino pins that aren't connected to anything are ignored
2. **Proper Ground Reference**: Ground nets are normalized to "GND" for the MNA solver
3. **Resistor Simulation**: Resistors are NOT shorted when analog engine is active
4. **LED Brightness**: Calculated from actual current through the LED

## How It Works

### Circuit: Arduino Pin 13 → 220Ω Resistor → LED → GND

1. **AnalogBridge.loadCircuit()** receives the design
2. **AnalogEngine.loadCircuit()** processes only connected pins (13, GND.1)
3. **CircuitGraph.generateStamps()** creates MNA stamps:
   - MCU output stamp for pin 13 (5V voltage source with 25Ω output impedance)
   - Resistor stamp (220Ω between pin 13 net and LED anode)
   - LED stamp (diode model with ~2V drop)
4. **MNASolver.solve()** solves the linear system
5. **LED current** = (5V - 2V) / (25Ω + 220Ω) ≈ 12.2mA
6. **Brightness** = current / 20mA ≈ 61%

## Supported Components

| Component | Status | Notes |
|-----------|--------|-------|
| Resistor | ✅ | Linear resistance |
| LED | ✅ | Diode model + brightness calc |
| Voltage Source | ✅ | Battery, MCU 5V/3.3V |
| MCU Output | ✅ | 5V/0V with 25Ω output impedance |
| MCU Input | ✅ | 10MΩ input impedance |
| Potentiometer | ✅ | Variable voltage divider |
| Pushbutton | 🔄 | Wire when pressed |
| Capacitor | ❌ | Not yet implemented |
| Inductor | ❌ | Not yet implemented |

## Testing

Test with a simple LED circuit:
1. Arduino pin 13 → 220Ω resistor → LED → GND
2. Run simulation with `digitalWrite(13, HIGH)`
3. Expected: LED brightness ~60%
4. Change resistor to 1kΩ
5. Expected: LED brightness ~15%
