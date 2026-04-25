import { initProxy } from './utils/proxyBootstrap.js';

// RUN THIS FIRST - Handle Network Proxies (e.g. for IITM, Corp Firewalls)
await initProxy();

import express, { Request, Response, Application } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { optimizePlacement } from './services/placementAgent.js';
import { optimizeSmartConnections } from './services/wiringOptimizer.js';
import { STATIC_COMPONENT_DATA } from '@ziroeda/shared';
import ZiroUnifiedAI, {
    ProjectState,
    ChatMessage,
    TabType,
    createInitialProjectState
} from './services/orchestrator.js';

// Load environment variables
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env.local') });
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// ============================================
// UNIFIED ZIRO AI
// ============================================

let ziroAI: ZiroUnifiedAI | null = null;

function getZiroAI(): ZiroUnifiedAI {
    if (!ziroAI) {
        const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            console.log("[ZIRO] Running in MOCK MODE because API key is missing.");
            return {
                processMessage: async (message: string, history: any[], state: any) => {
                    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate thinking
                    
                    const tab = state.activeTab || 'idea';
                    if (tab === 'idea') {
                        return {
                            response: "Since you don't have an API key, I'm running in **Mock Mode**! I've automatically drafted a blueprint for a Blinking LED. Let's switch to the Circuit tab to build it!",
                            toolCalls: [{ name: 'update_blueprint', status: 'completed', result: 'Mock Blueprint generated' }],
                            stateUpdates: {
                                projectName: "Mock Blinking LED",
                                brief: { title: "Blinking LED", description: "A simple LED circuit", useCases: [], inputs: [], outputs: [], behavior: [], constraints: [], isReady: true }
                            },
                            switchToTab: 'circuit'
                        };
                    } else if (tab === 'circuit') {
                        return {
                            response: "Running in **Mock Mode**! Here is a sample Blinking LED circuit. Notice how the components are placed on the canvas and the code is written below.",
                            toolCalls: [{ name: 'update_circuit', status: 'completed', result: 'Mock Circuit updated' }],
                            stateUpdates: {
                                circuit: {
                                    components: [
                                        { id: "uno", type: "wokwi-arduino-uno", x: -100, y: 0, rotation: 0 },
                                        { id: "led", type: "wokwi-led", x: 100, y: -50, rotation: 0, attributes: { color: "red" } },
                                        { id: "res", type: "wokwi-resistor", x: 100, y: 20, rotation: 0, attributes: { value: "220" } }
                                    ],
                                    connections: [
                                        { from: "uno:13", to: "res:1", color: "green" },
                                        { from: "res:2", to: "led:A", color: "green" },
                                        { from: "uno:GND.1", to: "led:C", color: "black" }
                                    ],
                                    code: "void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(1000);\n  digitalWrite(13, LOW);\n  delay(1000);\n}\n"
                                }
                            }
                        };
                    } else if (tab === '3d') {
                        return {
                            response: "Running in **Mock Mode**! I've generated a simple 3D enclosure for your LED.",
                            toolCalls: [{ name: 'update_3d_model', status: 'completed', result: 'Mock Model updated' }],
                            stateUpdates: {
                                cad: {
                                    scadCode: "cube([30, 30, 10]);\ntranslate([15, 15, 10]) cylinder(h=5, r=2.5);",
                                    parameters: [],
                                    components: []
                                }
                            }
                        };
                    }
                    
                    return {
                        response: "Mock Mode: Not implemented for this tab yet.",
                        toolCalls: [],
                        stateUpdates: {}
                    };
                }
            } as any;
        }
        ziroAI = new ZiroUnifiedAI(apiKey);
    }
    return ziroAI;
}

// ============================================
// LEGACY CIRCUIT GENERATION (for backward compatibility)
// ============================================

const MODEL_NAME = "gemini-2.5-flash";

const COMPONENT_DOCS = Object.entries(STATIC_COMPONENT_DATA).map(([type, spec]: [string, any]) => {
    const pinList = spec.pins.map((p: any) => p.name).join(', ');
    return `- "${type}": Valid Pins: [${pinList}]`;
}).join('\n');

const ARCHITECT_INSTRUCTION = `
You are an expert Electronics Engineer specializing in CIRCUIT DESIGN and FIRMWARE DEVELOPMENT. 

**CORE DIRECTIVE:**
- Generate circuit designs with components and connections.
- EVERY component MUST have valid connections.
- Provide functional Arduino C++ code.

**STRICT COMPONENT & PIN DATABASE:**
${COMPONENT_DOCS}

**RULES:**
- Connection Format: ["sourceID:pin", "targetID:pin", "color"]
- Use Red for VCC/5V, Black for GND, Green/Blue/Yellow for signals.
- Only ONE microcontroller per circuit.
- Generate a project name.
`;

const INCREMENTAL_INSTRUCTION = `
You are an expert Electronics Engineer specializing in INCREMENTAL CIRCUIT MODIFICATIONS.

**CORE DIRECTIVE: INCREMENTAL UPDATES ONLY**
Return ONLY the changes needed, not the full circuit.

**OUTPUT STRUCTURE:**
- "addComponents": NEW components to add
- "removeComponentIds": IDs to remove (use SPARINGLY)
- "addConnections": NEW wires to add
- "removeConnections": Wires to remove
- "codeAction": MUST be "replace"
- "arduinoCode": FULL updated Arduino code

**STRICT COMPONENT & PIN DATABASE:**
${COMPONENT_DOCS}
`;

const circuitSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        explanation: { type: Type.STRING },
        projectName: { type: Type.STRING },
        arduinoCode: { type: Type.STRING },
        components: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    rotation: { type: Type.NUMBER },
                    label: { type: Type.STRING }
                },
                required: ["id", "type"]
            }
        },
        connections: {
            type: Type.ARRAY,
            items: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
    },
    required: ["explanation", "arduinoCode", "components", "connections"]
};

const incrementalSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        explanation: { type: Type.STRING },
        projectName: { type: Type.STRING },
        codeAction: { type: Type.STRING },
        arduinoCode: { type: Type.STRING },
        addComponents: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    rotation: { type: Type.NUMBER },
                    label: { type: Type.STRING }
                },
                required: ["id", "type"]
            }
        },
        removeComponentIds: { type: Type.ARRAY, items: { type: Type.STRING } },
        addConnections: {
            type: Type.ARRAY,
            items: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        removeConnections: {
            type: Type.ARRAY,
            items: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
    },
    required: ["explanation", "codeAction", "arduinoCode"]
};

// ============================================
// API ROUTES
// ============================================

// Health check
app.get('/health', (req: Request, res: Response) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        hasApiKey: !!(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY),
        version: '3.0.0-unified'
    });
});

// ============================================
// UNIFIED CHAT ENDPOINT
// ============================================

interface UnifiedChatRequest {
    message: string;
    chatHistory: ChatMessage[];
    projectState: ProjectState;
}

/**
 * POST /api/chat
 * Unified chat endpoint - AI adapts based on activeTab in projectState
 */
app.post('/api/chat', async (req: Request, res: Response) => {
    try {
        const { message, chatHistory = [], projectState } = req.body as UnifiedChatRequest;

        if (!message) {
            return res.status(400).json({ error: 'Message required' });
        }

        const state = projectState || createInitialProjectState();

        console.log(`[ZIRO] Tab: ${state.activeTab} | Message: "${message.substring(0, 50)}..."`);

        const ai = getZiroAI();
        const result = await ai.processMessage(message, chatHistory, state);

        // If circuit was modified, run placement optimization
        if (result.stateUpdates.circuit) {
            const updatedCircuit = result.stateUpdates.circuit;

            if (updatedCircuit.components && updatedCircuit.components.length > 0) {
                console.log(`[ZIRO] Running placement agent...`);
                const connections = updatedCircuit.connections?.map((c: any) =>
                    [c.from, c.to, c.color] as [string, string, string]
                ) || [];

                const placedComponents = await optimizePlacement(
                    updatedCircuit.components as any,
                    connections as any,
                    state.circuit?.components as any || []
                );

                console.log(`[ZIRO] Running wiring optimizer...`);
                const smartResult = optimizeSmartConnections(placedComponents, connections as any);

                result.stateUpdates.circuit = {
                    ...updatedCircuit,
                    components: smartResult.components.map((c: any) => ({
                        id: c.id,
                        type: c.type,
                        x: c.x,
                        y: c.y,
                        rotation: c.rotation || 0,
                        label: c.label,
                        attributes: c.attributes || {}
                    })),
                    connections: smartResult.connections.map((c: any) => ({
                        from: c[0],
                        to: c[1],
                        color: c[2]
                    }))
                };
            }
        }

        console.log(`[ZIRO] Response: ${result.toolCalls.length} tools${result.switchToTab ? `, suggest switch to ${result.switchToTab}` : ''}`);

        res.json({
            response: result.response,
            toolCalls: result.toolCalls,
            stateUpdates: result.stateUpdates,
            switchToTab: result.switchToTab
        });

    } catch (error: any) {
        console.error('[ZIRO] Error:', error.message);
        res.status(500).json({
            error: 'Chat processing failed',
            details: error.message
        });
    }
});

/**
 * POST /api/chat/stream
 * Streaming version of unified chat
 */
app.post('/api/chat/stream', async (req: Request, res: Response) => {
    try {
        const { message, chatHistory = [], projectState } = req.body as UnifiedChatRequest;

        if (!message) {
            return res.status(400).json({ error: 'Message required' });
        }

        // SSE headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const state = projectState || createInitialProjectState();

        // Send thinking event
        res.write(`data: ${JSON.stringify({ type: 'thinking', content: 'Processing...' })}\n\n`);

        const ai = getZiroAI();
        const result = await ai.processMessage(message, chatHistory, state);

        // Send tool calls
        for (const tc of result.toolCalls) {
            res.write(`data: ${JSON.stringify({
                type: 'tool_call',
                tool: tc.name,
                status: tc.status,
                result: tc.result
            })}\n\n`);
        }

        // Run placement if circuit modified
        if (result.stateUpdates.circuit) {
            res.write(`data: ${JSON.stringify({ type: 'thinking', content: 'Optimizing layout...' })}\n\n`);

            const updatedCircuit = result.stateUpdates.circuit;
            if (updatedCircuit.components && updatedCircuit.components.length > 0) {
                const connections = updatedCircuit.connections?.map((c: any) =>
                    [c.from, c.to, c.color] as [string, string, string]
                ) || [];

                const placedComponents = await optimizePlacement(
                    updatedCircuit.components as any,
                    connections as any,
                    state.circuit?.components as any || []
                );

                const smartResult = optimizeSmartConnections(placedComponents, connections as any);

                result.stateUpdates.circuit = {
                    ...updatedCircuit,
                    components: smartResult.components.map((c: any) => ({
                        id: c.id, type: c.type, x: c.x, y: c.y, rotation: c.rotation || 0,
                        label: c.label, attributes: c.attributes || {}
                    })),
                    connections: smartResult.connections.map((c: any) => ({
                        from: c[0], to: c[1], color: c[2]
                    }))
                };
            }
        }

        // Send final response
        res.write(`data: ${JSON.stringify({
            type: 'response',
            content: result.response,
            stateUpdates: result.stateUpdates,
            switchToTab: result.switchToTab
        })}\n\n`);

        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();

    } catch (error: any) {
        console.error('[ZIRO Stream] Error:', error.message);
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
        res.end();
    }
});

// ============================================
// LEGACY: Generate circuit endpoint
// ============================================

app.post('/api/generate', async (req: Request, res: Response) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            console.log("[Legacy API] Returning MOCK response because API key is missing");
            return res.json({
                explanation: "Mock Mode: Here is a sample Blinking LED circuit.",
                projectName: "Mock Blinking LED",
                arduinoCode: "void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(1000);\n  digitalWrite(13, LOW);\n  delay(1000);\n}\n",
                components: [
                    { id: "uno", type: "wokwi-arduino-uno", x: -100, y: 0, rotation: 0 },
                    { id: "led", type: "wokwi-led", x: 100, y: -50, rotation: 0, attributes: { color: "red" } },
                    { id: "res", type: "wokwi-resistor", x: 100, y: 20, rotation: 0, attributes: { value: "220" } }
                ],
                connections: [
                    ["uno:13", "res:1", "green"],
                    ["res:2", "led:A", "green"],
                    ["uno:GND.1", "led:C", "black"]
                ]
            });
        }

        const { history, currentComponents = [], currentConnections = [] } = req.body;

        if (!history || !Array.isArray(history)) {
            return res.status(400).json({ error: 'Invalid request: history required' });
        }

        const useIncrementalMode = currentComponents.length > 0;
        console.log(`[Legacy API] Generating circuit (${useIncrementalMode ? 'incremental' : 'full'} mode)`);

        const stateContext = `CURRENT CIRCUIT STATE:
Components: ${JSON.stringify(currentComponents.map((c: any) => ({
            id: c.id, type: c.type, label: c.label, attributes: c.attributes
        })))}
Connections: ${JSON.stringify(currentConnections)}
---`;

        const contents = history.map((msg: any, idx: number) => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{
                text: idx === history.length - 1 && msg.role === 'user'
                    ? `${stateContext}\n\nUser Request: ${msg.text}`
                    : msg.text
            }]
        }));

        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents,
            config: {
                systemInstruction: useIncrementalMode ? INCREMENTAL_INSTRUCTION : ARCHITECT_INSTRUCTION,
                responseMimeType: "application/json",
                responseSchema: useIncrementalMode ? incrementalSchema : circuitSchema,
            }
        });

        const text = response.text;
        if (!text) return res.status(500).json({ error: 'No response from AI' });

        const aiResult = JSON.parse(text);

        let finalComponents: any[];
        let finalConnections: any[];

        if (useIncrementalMode) {
            finalComponents = [...currentComponents];
            finalConnections = [...currentConnections];

            if (aiResult.removeComponentIds?.length > 0) {
                const removeSet = new Set(aiResult.removeComponentIds);
                finalComponents = finalComponents.filter((c: any) => !removeSet.has(c.id));
                finalConnections = finalConnections.filter((conn: any) => {
                    const srcId = conn[0].split(':')[0];
                    const tgtId = conn[1].split(':')[0];
                    return !removeSet.has(srcId) && !removeSet.has(tgtId);
                });
            }

            if (aiResult.addComponents?.length > 0) {
                const newComps = aiResult.addComponents.map((c: any) => ({
                    ...c, x: 0, y: 0, rotation: c.rotation ?? 0, attributes: c.attributes || {}
                }));
                finalComponents = [...finalComponents, ...newComps];
            }

            if (aiResult.removeConnections?.length > 0) {
                const removeConnSet = new Set(aiResult.removeConnections.map((c: any) => `${c[0]}|${c[1]}|${c[2]}`));
                finalConnections = finalConnections.filter((conn: any) =>
                    !removeConnSet.has(`${conn[0]}|${conn[1]}|${conn[2]}`)
                );
            }

            if (aiResult.addConnections?.length > 0) {
                finalConnections = [...finalConnections, ...aiResult.addConnections];
            }
        } else {
            finalComponents = (aiResult.components || []).map((c: any) => ({
                ...c, x: 0, y: 0, rotation: c.rotation ?? 0, attributes: c.attributes || {}
            }));
            finalConnections = aiResult.connections || [];
        }

        if (finalComponents.length > 0) {
            console.log(`[Legacy API] Running placement agent...`);
            finalComponents = await optimizePlacement(finalComponents, finalConnections, currentComponents);

            console.log(`[Legacy API] Running wiring optimizer...`);
            const smartResult = optimizeSmartConnections(finalComponents, finalConnections);
            finalComponents = smartResult.components;
            finalConnections = smartResult.connections;
        }

        res.json({
            explanation: aiResult.explanation || "",
            projectName: aiResult.projectName,
            arduinoCode: aiResult.arduinoCode || "",
            components: finalComponents,
            connections: finalConnections
        });

    } catch (error: any) {
        console.error('[Legacy API] Error:', error.message);
        res.status(500).json({ error: 'Generation failed', details: error.message });
    }
});

// ============================================
// GLOBAL ERROR HANDLER
// ============================================
app.use((err: any, req: Request, res: Response, next: express.NextFunction) => {
    console.error('🚨 [ZiroEDA Global Error]:', err);
    
    // Prevent sensitive information leak in production
    const isDev = process.env.NODE_ENV !== 'production';
    
    res.status(err.status || 500).json({
        error: 'Internal Server Error',
        message: err.message || 'An unexpected error occurred in ZiroEDA backend.',
        stack: isDev ? err.stack : undefined,
        timestamp: new Date().toISOString()
    });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
    console.log(`🚀 ZiroEDA Unified AI v3.0 running on port ${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health`);
    console.log(`   Chat: POST http://localhost:${PORT}/api/chat`);
    console.log(`   Stream: POST http://localhost:${PORT}/api/chat/stream`);
    console.log(`   Legacy: POST http://localhost:${PORT}/api/generate`);
    console.log(`   API Key: ${process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY ? 'Yes' : 'No'}`);
});

export default app;
