
export type TabType = 'idea' | 'circuit' | '3d' | 'fabricate';

export type ComponentType =
  | 'wokwi-arduino-uno'
  | 'wokwi-arduino-nano'
  | 'wokwi-arduino-mega'
  | 'wokwi-resistor'
  | 'wokwi-led'
  | 'wokwi-pushbutton'
  | 'wokwi-slide-switch'
  | 'wokwi-potentiometer'
  | 'wokwi-dht22'
  | 'wokwi-hc-sr04'
  | 'wokwi-pir-motion-sensor'
  | 'wokwi-photoresistor-sensor'
  | 'wokwi-mpu6050'
  | 'wokwi-neopixel'
  | 'wokwi-7segment'
  | 'wokwi-buzzer'
  | 'wokwi-servo'
  | 'wokwi-lcd1602'
  | 'wokwi-ssd1306'
  | 'wokwi-membrane-keypad'
  | 'wokwi-ky-040'
  | 'wokwi-ds1307'
  | 'wokwi-hx711'
  | 'wokwi-heart-beat-sensor'
  | 'wokwi-ir-receiver'
  | 'wokwi-ky-023'
  | 'wokwi-flame-sensor' // Added
  | 'wokwi-74hc165' // 8-bit Shift Register
  | 'wokwi-74hc555' // CMOS Timer
  | 'wokwi-lcd2004' // 20x4 LCD
  | 'wokwi-rgb-led' // RGB LED
  | 'wokwi-ntc-temperature-sensor' // NTC Thermistor
  | string;

export interface CircuitComponent {
  id: string;
  type: ComponentType;
  x: number;
  y: number;
  rotation: number;
  attributes: Record<string, string | number | boolean>;
  label?: string;
  width?: number;
  height?: number;
  code?: string;
  name?: string;
  attrs?: Record<string, string | number | boolean>;
}

// Tuple: ["sourceID:pinName", "targetID:pinName", "color"]
export type WokwiConnection = [string, string, string];

export interface Connection {
  from: string;       // componentId
  to: string;         // componentId
  fromPort?: string;
  toPort?: string;
  color?: string;
}

export interface CircuitDesign {
  components: CircuitComponent[];
  connections: Connection[];
  arduinoCode?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  content?: string;
  isError?: boolean;
}

export interface DesignResponse {
  explanation: string;
  projectName?: string;
  arduinoCode: string;
  components: CircuitComponent[];
  connections: WokwiConnection[];
}

/**
 * Incremental Design Update Schema
 * AI returns only the CHANGES, not the full state.
 * This is more token-efficient and reduces errors.
 */
export interface IncrementalDesignUpdate {
  explanation: string;
  projectName?: string;

  // Code updates - can be full replacement or patch
  codeAction?: 'replace' | 'patch';
  arduinoCode?: string;  // Full code if 'replace', or patch instructions if 'patch'

  // Component mutations
  addComponents?: Omit<CircuitComponent, 'x' | 'y'>[];  // New components (layout engine assigns positions)
  removeComponentIds?: string[];                         // IDs of components to remove
  updateComponents?: Partial<CircuitComponent>[];        // Partial updates (must include 'id')

  // Connection mutations
  addConnections?: WokwiConnection[];     // New wires to add
  removeConnections?: WokwiConnection[];  // Exact wires to remove
}

export interface Point {
  x: number;
  y: number;
}

export interface DebugLogEntry {
  id: string;
  timestamp: number;
  type: 'request' | 'response' | 'error';
  summary: string;
  payload: any;
}

// =====================================================
// ORCHESTRATOR TYPES (for unified AI system)
// =====================================================

export interface ProjectBrief {
  title: string;
  description: string;
  useCases: string[];
  inputs: string[];
  outputs: string[];
  behavior: string[];
  constraints: string[];
  isReady: boolean;
  consultation?: string;
  hardwarePlatform?: string;
  powerStrategy?: string;
  complexity?: string;
  readme?: string;
}

export interface ScadParameter {
  name: string;
  type: 'number' | 'string' | 'boolean';
  value: number | string | boolean;
  defaultValue: number | string | boolean;
  min?: number;
  max?: number;
  step?: number;
  description?: string;
}

export interface ProjectState {
  brief: ProjectBrief;
  circuit: {
    components: CircuitComponent[];
    connections: WireConnection[];
    code: string;
  };
  cad: {
    scadCode: string;
    parameters: ScadParameter[];
    components: { id: string; name: string; visible: boolean }[];
  };
  fabricate?: {
    lastExportAt?: string;
    notes?: string;
  };
  projectName: string;
  activeTab: 'idea' | 'circuit' | '3d' | 'fabricate';
  lastUpdated: string;
}

export interface WireConnection {
  from: string;
  to: string;
  color: string;
}

export interface OrchestratorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolCall[];
  timestamp: string;
}

export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, any>;
  status: 'pending' | 'executing' | 'completed' | 'error';
  result?: any;
  error?: string;
}

export interface OrchestratorResponse {
  response: string;
  toolCalls: ToolCall[];
  updatedState: Partial<ProjectState>;
  switchTab?: 'idea' | 'circuit' | '3d' | 'fabricate';
}

