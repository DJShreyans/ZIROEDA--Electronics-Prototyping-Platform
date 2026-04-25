# ZiroEDA UI Redesign Plan v2.0 🎨

## Executive Summary

Complete UI redesign for ZiroEDA - a **world-class hardware prototyping platform** with:
1. **Block Diagram** - High-level system planning
2. **Simulation** - Wokwi-style circuit building + live testing
3. **MCAD** - Enclosure/case design (code + manual editing)

**Target Audience:**
- Students (EE/ECE/CS learning electronics)
- Hobbyists (Arduino, ESP32, Raspberry Pi makers)
- Professional Engineers (quick prototyping)

---

## 🚀 User Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        ZiroEDA Complete Workflow                        │
├─────────────────┬─────────────────────┬─────────────────────────────────┤
│  BLOCK DIAGRAM  │     SIMULATION      │          MCAD                   │
│                 │                     │                                 │
│  📦 Plan your   │  🔌 Build circuit + │  📐 Design enclosure/case       │
│     system      │     Test live       │     for your project            │
│                 │                     │                                 │
│  High-level     │  Realistic 3D       │  3D printable case              │
│  blocks &       │  components like    │  with components positioned     │
│  connections    │  Wokwi              │  exactly as in simulation       │
└─────────────────┴─────────────────────┴─────────────────────────────────┘
```

---

## 🎨 Layout Architecture

### Three-Panel Layout

```
┌────────────────┬──────────────────────────────────┬────────────────┐
│   LEFT PANEL   │            CENTER                │  RIGHT PANEL   │
│                │            CANVAS                │                │
│   💬 AI CHAT   │                                  │  📦 COMPONENT  │
│                │    (Block/Simulation/MCAD)       │     LIBRARY    │
│   Gemini AI    │                                  │                │
│   • Ask help   │                                  │  • Drag & Drop │
│   • Generate   │                                  │  • Search      │
│   • Explain    │                                  │  • Categories  │
│                │                                  │                │
└────────────────┴──────────────────────────────────┴────────────────┘
```

### Two-Row Top Bar (Like Tinkercad/Google Docs)

```
┌────────────────────────────────────────────────────────────────────────┐
│ ROW 1: [🔷 ZiroEDA] [Project Name    ▼] [Block│Sim│CAD] [▶ Run][Share]│
├────────────────────────────────────────────────────────────────────────┤
│ ROW 2: [Context-sensitive tools based on active mode]                  │
│                                                                        │
│ Block Diagram:                                                         │
│ [➕ Add Block] [🔗 Connect] [📐 Auto-layout] [🗑️ Delete] [↩️ Undo]     │
│                                                                        │
│ Simulation:                                                            │
│ [🔌 Wire] [🔄 Rotate] [🗑️ Delete] [🔍+ 🔍-] [📟 Serial] [</> Code]    │
│                                                                        │
│ MCAD:                                                                  │
│ [⬜ Cube] [⚪ Cylinder] [🔵 Sphere] [📥 Import] [T Text] [⭕ Hole]      │
│ [📦 Group] [📂 Ungroup] [⬌ Align] [🔲 Mirror] [📏 Ruler]               │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📐 Mode Details

### 1. Block Diagram Mode

**Purpose**: High-level system visualization before detailed design

**Features**:
- Drag & drop functional blocks (Power, MCU, Sensor, Display, etc.)
- Connect blocks with labeled arrows (I2C, SPI, UART, GPIO)
- Auto-layout algorithm
- Annotations and notes
- Export to PNG/SVG

**Block Categories**:
```
⚡ Power       → Battery, USB, Solar, LDO, Buck/Boost
🧠 MCU         → ESP32, Arduino, STM32, RP2040, ATtiny
📡 Sensors     → DHT22, BMP280, MPU6050, Ultrasonic, PIR
📺 Displays    → OLED, LCD, E-Paper, LED Matrix, 7-Segment
🔊 Actuators   → Motor, Servo, Relay, Buzzer, Solenoid
📻 Wireless    → WiFi, Bluetooth, LoRa, NRF24, Zigbee
💾 Storage     → SD Card, EEPROM, Flash
🔌 Interface   → USB, UART, CAN, RS485
```

### 2. Simulation Mode

**Purpose**: Build circuit + test in real-time (like Wokwi)

**Key Features**:
- **Realistic 3D Components** - Look like real modules, not just symbols
- **Unified Design + Simulation** - No separate modes
- **Live Testing** - Components respond in real-time
- **Visual Feedback** - LEDs glow, displays show content, motors spin
- **Serial Monitor** - See output from MCU
- **Code Editor** - Write/upload Arduino/ESP-IDF code

**Component Rendering**:
- ESP32 modules with actual pin layout
- Breadboard with realistic connections
- Colored wires (red=VCC, black=GND, others=signals)
- Real-time value displays (temperature, humidity, etc.)

**Tools** (Tinkercad-style):
```
[🔌 Wire]     - Draw connections
[🔄 Rotate]   - Rotate component
[🗑️ Delete]  - Remove component
[🔍+ 🔍-]    - Zoom in/out
[📟 Serial]  - Open serial monitor
[</> Code]   - Open code editor
[⏸️ Pause]   - Pause simulation
```

### 3. MCAD Mode (Enclosure Design)

**Purpose**: Design 3D printable enclosures for projects

**Key Innovation**: 
- **Same components from Simulation appear in MCAD**
- Position them in the enclosure exactly as wired
- AI can generate enclosure from prompt
- Code-based + Manual editing (like OpenSCAD meets Tinkercad)

**Features**:
- Import component positions from Simulation
- Parametric enclosure templates
- Custom 3D shapes (Box, Cylinder, Sphere, etc.)
- Boolean operations (Union, Difference/Hole, Intersection)
- Cutouts for USB, sensors, displays
- Mounting holes, snap-fits, hinges
- Export to STL for 3D printing
- Export to STEP for manufacturing

**Code-Based MCAD** (OpenSCAD-like syntax):
```javascript
enclosure(size=[80, 50, 25], wall=2, fillet=3) {
  // Components imported from simulation
  component(ESP32_WROOM, pos=[40, 25, 5])
  component(DHT22, pos=[10, 10, 5])
  
  // Cutouts
  cutout(USB_C, side="left", pos=[25, 10])
  vent_grid(side="right", pos=[25, 15], holes=6)
  
  // Mounting
  mounting_posts(corners=true, diameter=3)
}
```

**Tools** (Tinkercad-style Row 2):
```
[⬜ Cube]     - Add box primitive
[⚪ Cylinder] - Add cylinder
[🔵 Sphere]   - Add sphere
[📥 Import]   - Import STL
[T Text]      - Add 3D text
[⭕ Hole]     - Make shape a hole
[📦 Group]    - Boolean union
[📂 Ungroup]  - Separate shapes
[⬌ Align]    - Align objects
[🔲 Mirror]   - Mirror object
[📏 Ruler]    - Measure distances
```

---

## 💬 AI Chat Panel

**Always visible on left side**

**Capabilities**:
- Generate block diagrams from description
- Suggest components for a task
- Write Arduino/ESP-IDF code
- Generate enclosure designs
- Answer electronics questions
- Debug issues
- Explain concepts

**Example Interactions**:

```
User: "I want to make a weather station with ESP32"
AI: Creates block diagram with ESP32, BMP280, DHT22, OLED display

User: "Connect the DHT22 to GPIO4"
AI: Adds wire in simulation view

User: "Create a case for this with a window for the OLED"
AI: Generates MCAD enclosure with display cutout
```

---

## 📦 Component Library Panel

**Always visible on right side**

**Layout**:
```
┌─────────────────────────┐
│ 🔍 Search components... │
├─────────────────────────┤
│ [Popular] [MCU] [Sensors│
│  Displays] [Actuators]  │
│  [Passive] [Connectors] │
├─────────────────────────┤
│ ┌─────┐ ┌─────┐        │
│ │ESP32│ │Ardu │        │
│ │     │ │ino  │        │
│ │ [+] │ │ [+] │        │
│ └─────┘ └─────┘        │
│ ┌─────┐ ┌─────┐        │
│ │ LED │ │10kΩ │        │
│ │     │ │     │        │
│ │ [+] │ │ [+] │        │
│ └─────┘ └─────┘        │
└─────────────────────────┘
```

**Features**:
- Visual previews (real photos + symbols)
- Fuzzy search
- Recently used section
- Favorites
- Drag to canvas to add

---

## 🎨 Visual Design System

### Colors

```css
:root {
  /* Backgrounds */
  --bg-primary: #09090b;      /* Deepest black */
  --bg-secondary: #121218;    /* Slightly lighter */
  --bg-tertiary: #1a1a22;     /* Panels */
  --bg-elevated: #242430;     /* Cards, hover */
  
  /* Borders */
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-default: rgba(255, 255, 255, 0.1);
  --border-strong: rgba(255, 255, 255, 0.15);
  
  /* Text */
  --text-primary: #fafafa;
  --text-secondary: #a1a1aa;
  --text-muted: #52525b;
  
  /* Accents */
  --accent-cyan: #00d4ff;     /* Primary brand */
  --accent-purple: #8b5cf6;   /* Secondary */
  --accent-green: #10b981;    /* Success, Run */
  --accent-amber: #f59e0b;    /* Warning */
  --accent-red: #ef4444;      /* Error */
  
  /* Simulation */
  --led-glow: #00ff88;        /* LED on */
  --wire-vcc: #ef4444;        /* Red */
  --wire-gnd: #27272a;        /* Dark */
  --wire-signal: #3b82f6;     /* Blue */
}
```

### Typography

```css
/* Headers */
font-family: 'Outfit', sans-serif;
font-weight: 600;

/* Body */
font-family: 'Inter', sans-serif;
font-weight: 400;

/* Code */
font-family: 'JetBrains Mono', monospace;
font-weight: 400;
```

### Effects

```css
/* Glassmorphism panels */
.glass-panel {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
}

/* Glow on active/hover */
.glow {
  box-shadow: 0 0 20px rgba(0, 212, 255, 0.3);
}

/* Component card */
.component-card {
  background: var(--bg-tertiary);
  border-radius: 8px;
  transition: all 0.2s ease;
}

.component-card:hover {
  background: var(--bg-elevated);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}
```

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - App Router
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Radix UI** - Primitives
- **Zustand** - State

### Canvas/Graphics
- **React Flow** - Block diagram connections
- **Three.js** - 3D rendering (Simulation + MCAD)
- **Konva.js** - 2D canvas (alternative)

### MCAD Engine Options
- **JSCAD/OpenJSCAD** - JavaScript CAD (code-based)
- **Manifold** - Fast boolean operations
- **three-csg-ts** - CSG for Three.js
- **Custom DSL** - Our own enclosure language

### Simulation Engine
- **esp32js** - Our ESP32 simulator!
- **avr8js** - Arduino simulation
- **Web Workers** - Background execution

### Backend
- **Node.js/Express** or **tRPC**
- **PostgreSQL** - Database
- **Redis** - Caching
- **Google Gemini** - AI

---

## 📋 Implementation Sprints

### Sprint 1: Foundation (Week 1-2)
- [ ] New design system (colors, typography)
- [ ] Three-panel layout
- [ ] Two-row top bar
- [ ] Basic canvas component

### Sprint 2: Block Diagram (Week 3-4)
- [ ] Block library (20+ types)
- [ ] Drag & drop
- [ ] Connection drawing
- [ ] Auto-layout
- [ ] AI integration

### Sprint 3: Simulation (Week 5-6)
- [ ] 3D component rendering
- [ ] Wiring system
- [ ] esp32js integration
- [ ] Serial monitor
- [ ] Code editor

### Sprint 4: MCAD (Week 7-8)
- [ ] 3D viewport
- [ ] JSCAD/CSG integration
- [ ] Enclosure primitives
- [ ] Code editor
- [ ] STL export

### Sprint 5: Polish (Week 9-10)
- [ ] Animations
- [ ] Responsive design
- [ ] Performance
- [ ] User testing

---

## 📝 Key Differentiators

| Feature | ZiroEDA | Wokwi | Tinkercad |
|---------|---------|-------|-----------|
| Block Diagram | ✅ | ❌ | ❌ |
| Simulation | ✅ Realistic | ✅ | ❌ |
| MCAD/Enclosure | ✅ | ❌ | ✅ (separate) |
| AI Assistant | ✅ Gemini | ❌ | ❌ |
| Code-based CAD | ✅ | ❌ | ❌ |
| Unified Workflow | ✅ All-in-one | ❌ | ❌ |

---

## 📁 Files for Reference

- **esp32js**: `github.com/RukadeAkshay01/esp32js` (12k+ lines)
- **ZiroEDA**: `C:\Users\aksha\Desktop\ziroeda_ide-1`
- **Mockups**: See generated images in session

---

*Document Version: 2.0*
*Created: January 21, 2026*
*Author: Antigravity AI + Akshay Rukade*
