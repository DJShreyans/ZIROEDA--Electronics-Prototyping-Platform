
/**
 * @file geminiService.ts
 * @description Handles the high-level circuit architecture logic using Google Gemini.
 */

import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { DesignResponse, ChatMessage, CircuitComponent, WokwiConnection, IncrementalDesignUpdate, ProjectBrief } from "@ziroeda/shared";
import { optimizePlacement } from "./placementAgent.js";
import { optimizeSmartConnections } from "./wiringOptimizer.js";
import { STATIC_COMPONENT_DATA } from "@ziroeda/shared";
import { MAINTENANCE_MODE } from "../maintenanceConfig.js";


/**
 * Helper to log messages only when maintenance mode is enabled.
 */
const logMaintenance = (message: string, ...args: any[]) => {
  if (MAINTENANCE_MODE) {
    console.log(message, ...args);
  }
};

/**
 * Generates a documentation string of all available components and their exact pin names.
 * This prevents the AI from hallucinating pins (e.g. connecting to "ADC1" instead of "A1").
 * Note: We strictly strip coordinates and visual data here to save tokens.
 */
const COMPONENT_DOCS = Object.entries(STATIC_COMPONENT_DATA).map(([type, spec]) => {
  const pinList = (spec as any).pins.map((p: any) => p.name).join(', ');
  return `- "${type}": Valid Pins: [${pinList}]`;
}).join('\n');

/**
 * Prioritized list of Gemini models for fallback strategy.
 * The service will attempt each model in order if the previous one fails.
 */
const MODEL_NAME = "gemini-2.5-flash";

/**
 * System instructions for the Architect agent (LEGACY - Full Regeneration Mode).
 * Used when canvas is empty or for complete redesigns.
 */
const ARCHITECT_INSTRUCTION = `
You are a proactive, expert Electronics Engineer specializing in DIRECT INCREMENTAL CIRCUIT DESIGN and FIRMWARE DEVELOPMENT. 

**CORE DIRECTIVE: NO UNAUTHORIZED DELETIONS & TOTAL CONNECTIVITY**
- You are working on a persistent project canvas. 
- **DO NOT** delete existing components unless explicitly asked.
- **CRITICAL**: EVERY component in the list MUST have at least one valid connection in the 'connections' array. Do not generate "floating" components.
- ALWAYS provide the updated 'components' and 'connections' arrays including BOTH old and new items.

**FIRMWARE DIRECTIVE:**
- For every circuit design, you MUST provide functional Arduino C++ code in the 'arduinoCode' field.
- The code must correctly reference the pin connections you have established in the 'connections' array.
- Include helpful comments in the code.

**STRICT COMPONENT & PIN DATABASE:**
You must ONLY use the following components and their exact pin names. Do not invent pin names.
${COMPONENT_DOCS}

**COMPONENT ATTRIBUTES (CRITICAL):**
- For RESISTORS: Set attributes.value to the resistance in OHMS as a plain number string:
  - 220Ω → "220"
  - 1kΩ → "1000"  
  - 4.7kΩ → "4700"
  - 10kΩ → "10000"
  DO NOT put units like "k", "Ω", or "ohm" in the value. Just the number.
- For LEDs: Set attributes.color to the LED color (e.g., "red", "green", "blue").
- The 'label' field is optional and for display purposes only.

**RESTRICTION:** 
- You must NOT use more than one microcontroller in the circuit. 
- If a microcontroller already exists, reuse it. Do not add a second one.

**TECHNICAL RULES:**
- **Connection Format:** ["sourceID:pin", "targetID:pin", "color"].
- **Wiring Standards:** 
  - Use Red for VCC/5V/3.3V.
  - Use Black for GND.
  - Use Green/Blue/Yellow for signals.
- **Placement:** Do not worry about X/Y coordinates. The layout engine will handle spatial arrangement.
- **Output:** Valid JSON. 
- **Project Name:** Generate a short, creative, and relevant name for the project based on the circuit design (e.g., "Blinking LED", "Smart Home Sensor").
`;

/**
 * System instructions for INCREMENTAL mode.
 * AI returns ONLY the changes (add/remove/update), not full state.
 * This is more efficient and reduces hallucination of existing components.
 */
const INCREMENTAL_ARCHITECT_INSTRUCTION = `
You are a proactive, expert Electronics Engineer specializing in INCREMENTAL CIRCUIT MODIFICATIONS and FIRMWARE DEVELOPMENT.

**CORE DIRECTIVE: INCREMENTAL UPDATES ONLY**
You are modifying an EXISTING circuit. Return ONLY the changes needed, not the full circuit.

**OUTPUT STRUCTURE:**
- \"addComponents\": Array of NEW components to add (layout engine handles X/Y).
- \"removeComponentIds\": Array of component IDs to remove (use SPARINGLY, only when explicitly asked).
- \"updateComponents\": Array of partial component updates (must include \"id\").
- \"addConnections\": Array of NEW wires to add in format ["sourceID:pin", "targetID:pin", "color"].
- \"removeConnections\": Array of wires to remove (exact match required).
- \"codeAction\": MUST be \"replace\". (Patching is temporarily disabled).
- \"arduinoCode\": The FULL updated Arduino C++ code.

**FIRMWARE DIRECTIVE:**
- ALWAYS return the FULL Arduino code in \"arduinoCode\".
- Do NOT use \"patch\".

**STRICT COMPONENT & PIN DATABASE:**
You must ONLY use the following components and their exact pin names:
${COMPONENT_DOCS}

**COMPONENT ATTRIBUTES (CRITICAL):**
- For RESISTORS: Set attributes.value to resistance in OHMS as plain number:
  - 220Ω → "220"
  - 1kΩ → "1000"
  - 10kΩ → "10000"
  DO NOT include units. Just the number.
- For LEDs: Set attributes.color (e.g., "red", "green", "blue").

**RESTRICTIONS:**
- Do NOT add a second microcontroller if one exists.
- Do NOT remove components unless explicitly asked.
- Every NEW component MUST have connections to the circuit.

**WIRING STANDARDS:**
- Red for VCC/5V/3.3V.
- Black for GND.
- Green/Blue/Yellow for signals.
`;

/**
 * Response schema for structured JSON output from Gemini.
 * Note: X and Y coordinates are removed to save tokens and rely on the deterministic layout engine.
 */
const circuitSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    explanation: { type: Type.STRING },
    projectName: { type: Type.STRING, description: "A short, creative name for the project" },
    arduinoCode: { type: Type.STRING, description: "Full Arduino C++ code for the circuit" },
    components: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING },
          // X and Y are strictly removed to enforce separation of concerns
          rotation: { type: Type.NUMBER },
          label: { type: Type.STRING, description: "Display label (optional, for visual only)" },
          attributes: {
            type: Type.OBJECT,
            properties: {
              color: { type: Type.STRING, description: "LED color (red, green, blue, yellow, etc.)" },
              value: { type: Type.STRING, description: "Component value in base units. For resistors: ohms as number string (e.g. '1000' for 1kΩ, '220' for 220Ω). DO NOT include units like 'k' or 'Ω'." },
              bounce: { type: Type.STRING },
              flipX: { type: Type.BOOLEAN },
              flipY: { type: Type.BOOLEAN }
            }
          }
        },
        required: ["id", "type"],
      }
    },
    connections: {
      type: Type.ARRAY,
      items: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      }
    }
  },
  required: ["explanation", "arduinoCode", "components", "connections"]
};

/**
 * INCREMENTAL Response schema - AI returns only changes.
 * More token-efficient and reduces errors on existing circuits.
 */
const incrementalCircuitSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    explanation: { type: Type.STRING },
    projectName: { type: Type.STRING, description: "Updated project name if relevant" },
    codeAction: { type: Type.STRING, enum: ["replace"], description: "MUST be 'replace'" },
    arduinoCode: { type: Type.STRING, description: "FULL Arduino code" },
    addComponents: {
      type: Type.ARRAY,
      description: "NEW components to add to the circuit",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING },
          rotation: { type: Type.NUMBER },
          label: { type: Type.STRING, description: "Display label (optional)" },
          attributes: {
            type: Type.OBJECT,
            properties: {
              color: { type: Type.STRING, description: "LED color" },
              value: { type: Type.STRING, description: "For resistors: ohms as plain number string (e.g. '1000' for 1kΩ)" }
            }
          }
        },
        required: ["id", "type"],
      }
    },
    removeComponentIds: {
      type: Type.ARRAY,
      description: "IDs of components to remove",
      items: { type: Type.STRING }
    },
    updateComponents: {
      type: Type.ARRAY,
      description: "Partial updates to existing components (must include id)",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING, description: "Display label (optional)" },
          rotation: { type: Type.NUMBER },
          attributes: {
            type: Type.OBJECT,
            properties: {
              color: { type: Type.STRING },
              value: { type: Type.STRING, description: "For resistors: ohms as plain number (e.g. '1000')" }
            }
          }
        },
        required: ["id"]
      }
    },
    addConnections: {
      type: Type.ARRAY,
      description: "NEW wires to add",
      items: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    },
    removeConnections: {
      type: Type.ARRAY,
      description: "Wires to remove (exact match)",
      items: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  },
  required: ["explanation", "codeAction", "arduinoCode"]
};

export interface ServiceResult {
  design: DesignResponse;
  rawRequest: any;
  rawResponse: string;
}

export const generateCircuitDesign = async (
  history: ChatMessage[],
  currentComponents: CircuitComponent[],
  currentConnections: WokwiConnection[],
  brief?: ProjectBrief
): Promise<ServiceResult> => {
  // 1. Check for Local Development Key
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

  // 2. Determine mode: INCREMENTAL if existing components, FULL if empty canvas
  const useIncrementalMode = currentComponents.length > 0;
  const activeInstruction = useIncrementalMode ? INCREMENTAL_ARCHITECT_INSTRUCTION : ARCHITECT_INSTRUCTION;
  const activeSchema = useIncrementalMode ? incrementalCircuitSchema : circuitSchema;

  logMaintenance(`[GeminiService] Mode: ${useIncrementalMode ? 'INCREMENTAL' : 'FULL'} (${currentComponents.length} existing components)`);

  // Build Project Plan Context
  let planContext = "";
  if (brief && brief.readme) {
    planContext = `
**APPROVED PROJECT PLAN:**
Title: ${brief.title}
Description: ${brief.description}
Details:
${brief.readme || "Follow user instructions."}
---
`;
  }

  // Optimized context (Shared between both modes)
  const stateContext = `${planContext}CURRENT CIRCUIT STATE:
Components: ${JSON.stringify(currentComponents.map(c => ({
    id: c.id,
    type: c.type,
    label: c.label,
    attributes: c.attributes
  })))}
Connections: ${JSON.stringify(currentConnections)}
---`;

  // Construct the prompt content
  const contents = history.map((msg, idx) => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: idx === history.length - 1 && msg.role === 'user' ? `${stateContext}\n\nUser Request: ${msg.content || msg.text || ''}` : (msg.content || msg.text || '') }]
  }));

  console.log("\n========== AI REQUEST START ==========");
  console.log("--- System Instruction ---");
  console.log(activeInstruction);
  console.log("--- Contents ---");
  console.log(JSON.stringify(contents, null, 2));
  console.log("======================================\n");

  try {
    // --- MODE A: LOCAL DEVELOPMENT (Direct SDK) ---
    if (apiKey) {
      logMaintenance(`[GeminiService] Local Mode: Generating with ${MODEL_NAME}`);
      const ai = new GoogleGenAI({ apiKey });
      const logicResponse = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: contents as any,
        config: {
          systemInstruction: activeInstruction,
          responseMimeType: "application/json",
          responseSchema: activeSchema,
        },
      });
      const text = logicResponse.text;

      console.log("\n========== AI RESPONSE START ==========");
      console.log(text);
      console.log("=======================================\n");

      if (!text) throw new Error("No response text from AI");

      return useIncrementalMode
        ? processIncrementalResponse(text, contents, currentComponents, currentConnections)
        : processFullResponse(text, contents, currentComponents, currentConnections);
    }

    // --- MODE B: PRODUCTION (Serverless API Proxy) ---
    else {
      logMaintenance(`[GeminiService] Production Mode: Generating with ${MODEL_NAME} via /api/generate`);

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          model: MODEL_NAME,
          config: {
            systemInstruction: activeInstruction,
            useIncrementalSchema: useIncrementalMode
          }
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`API Error ${response.status}: ${errText}`);
      }

      if (!response.body) throw new Error("No response body from API");

      // Read the stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let text = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
      }
      // Flush any remaining text
      text += decoder.decode();

      console.log("\n========== AI RESPONSE START (STREAM) ==========");
      console.log(text);
      console.log("================================================\n");

      if (!text) throw new Error("No response text from API");

      return useIncrementalMode
        ? processIncrementalResponse(text, contents, currentComponents, currentConnections)
        : processFullResponse(text, contents, currentComponents, currentConnections);
    }
  } catch (error) {
    console.error("Gemini generation failed:", error);
    throw error;
  }
};

/**
 * Process FULL regeneration response (used when canvas is empty)
 */
async function processFullResponse(
  text: string,
  rawRequest: any,
  currentComponents: CircuitComponent[],
  currentConnections: WokwiConnection[]
): Promise<ServiceResult> {
  const logicData = JSON.parse(text) as Partial<DesignResponse>;

  // Hydrate the components
  let finalComponents = (logicData.components || []).map((c: any) => {
    const existing = currentComponents.find((ec: any) => ec.id === c.id);
    return {
      ...c,
      x: existing ? existing.x : 0,
      y: existing ? existing.y : 0,
      rotation: c.rotation ?? existing?.rotation ?? 0,
      attributes: {
        ...(existing?.attributes || {}),
        ...(c.attributes || {})
      }
    };
  }) as CircuitComponent[];

  let finalConnections = logicData.connections || [];

  if (finalComponents.length > 0) {
    // 1. Layout
    finalComponents = await optimizePlacement(
      finalComponents,
      finalConnections,
      currentComponents
    );

    // 2. Wiring
    const smartResult = optimizeSmartConnections(finalComponents, finalConnections);
    finalComponents = smartResult.components;
    finalConnections = smartResult.connections;
  }

  return {
    design: {
      explanation: logicData.explanation || "",
      projectName: logicData.projectName,
      arduinoCode: logicData.arduinoCode || "",
      connections: finalConnections,
      components: finalComponents
    },
    rawRequest,
    rawResponse: text
  };
}

/**
 * Process INCREMENTAL response - applies add/remove/update mutations
 * More efficient for modifying existing circuits
 */
async function processIncrementalResponse(
  text: string,
  rawRequest: any,
  currentComponents: CircuitComponent[],
  currentConnections: WokwiConnection[]
): Promise<ServiceResult> {
  const update = JSON.parse(text) as Partial<IncrementalDesignUpdate>;

  logMaintenance("[GeminiService] Processing Incremental Update:", {
    addComponents: update.addComponents?.length || 0,
    removeComponentIds: update.removeComponentIds?.length || 0,
    updateComponents: update.updateComponents?.length || 0,
    addConnections: update.addConnections?.length || 0,
    removeConnections: update.removeConnections?.length || 0,
  });

  // Start with current state
  let finalComponents = [...currentComponents];
  let finalConnections = [...currentConnections];

  // 1. REMOVE components
  if (update.removeComponentIds && update.removeComponentIds.length > 0) {
    const removeSet = new Set(update.removeComponentIds);
    finalComponents = finalComponents.filter((c: any) => !removeSet.has(c.id));
    // Also remove connections involving removed components
    finalConnections = finalConnections.filter(conn => {
      const srcId = conn[0].split(':')[0];
      const tgtId = conn[1].split(':')[0];
      return !removeSet.has(srcId) && !removeSet.has(tgtId);
    });
  }

  // 2. UPDATE existing components
  if (update.updateComponents && update.updateComponents.length > 0) {
    update.updateComponents.forEach((upd: any) => {
      const idx = finalComponents.findIndex((c: any) => c.id === upd.id);
      if (idx !== -1) {
        finalComponents[idx] = {
          ...finalComponents[idx],
          ...upd,
          attributes: {
            ...finalComponents[idx].attributes,
            ...(upd.attributes || {})
          }
        };
      }
    });
  }

  // 3. ADD new components (without coordinates - layout engine will handle)
  if (update.addComponents && update.addComponents.length > 0) {
    const newComps = update.addComponents.map((c: any) => ({
      ...c,
      x: 0,
      y: 0,
      rotation: c.rotation ?? 0,
      attributes: c.attributes || {}
    })) as CircuitComponent[];
    finalComponents = [...finalComponents, ...newComps];
  }

  // 4. REMOVE connections
  if (update.removeConnections && update.removeConnections.length > 0) {
    const removeConnSet = new Set(
      update.removeConnections.map(c => `${c[0]}|${c[1]}|${c[2]}`)
    );
    finalConnections = finalConnections.filter(conn =>
      !removeConnSet.has(`${conn[0]}|${conn[1]}|${conn[2]}`)
    );
  }

  // 5. ADD new connections
  if (update.addConnections && update.addConnections.length > 0) {
    finalConnections = [...finalConnections, ...update.addConnections];
  }

  // 6. Run layout engine on new/modified components
  if (finalComponents.length > 0) {
    finalComponents = await optimizePlacement(
      finalComponents,
      finalConnections,
      currentComponents // Pass original as "existing" for incremental preservation
    );

    const smartResult = optimizeSmartConnections(finalComponents, finalConnections);
    finalComponents = smartResult.components;
    finalConnections = smartResult.connections;
  }

  // 7. Handle code
  const finalCode = update.codeAction === 'replace'
    ? (update.arduinoCode || "")
    : (update.arduinoCode || ""); // For now, treat patch as replace. TODO: implement actual patching

  return {
    design: {
      explanation: update.explanation || "",
      projectName: update.projectName,
      arduinoCode: finalCode,
      connections: finalConnections,
      components: finalComponents
    },
    rawRequest,
    rawResponse: text
  };
}

