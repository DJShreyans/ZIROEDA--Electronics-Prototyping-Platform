
import { GoogleGenAI, Type, type Schema } from "@google/genai";

export const config = {
    runtime: 'edge',
    maxDuration: 60,
};

// Replicate schema definition for consistency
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
                    label: { type: Type.STRING },
                    attributes: {
                        type: Type.OBJECT,
                        properties: {
                            color: { type: Type.STRING },
                            value: { type: Type.STRING },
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

const incrementalCircuitSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        explanation: { type: Type.STRING },
        projectName: { type: Type.STRING },
        codeAction: { type: Type.STRING, enum: ["replace"], description: "MUST be 'replace'" },
        arduinoCode: { type: Type.STRING, description: "FULL Arduino code" },
        addComponents: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    type: { type: Type.STRING },
                    rotation: { type: Type.NUMBER },
                    label: { type: Type.STRING },
                    attributes: {
                        type: Type.OBJECT,
                        properties: {
                            color: { type: Type.STRING },
                            value: { type: Type.STRING }
                        }
                    }
                },
                required: ["id", "type"],
            }
        },
        removeComponentIds: { type: Type.ARRAY, items: { type: Type.STRING } },
        updateComponents: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    rotation: { type: Type.NUMBER },
                    attributes: {
                        type: Type.OBJECT,
                        properties: {
                            color: { type: Type.STRING },
                            value: { type: Type.STRING }
                        }
                    }
                },
                required: ["id"]
            }
        },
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

const ARCHITECT_INSTRUCTION = `
You are a proactive, expert Electronics Engineer specializing in DIRECT INCREMENTAL CIRCUIT DESIGN and FIRMWARE DEVELOPMENT. 
... (Instructions omitted for brevity, logic matches client-side) ...
`;

export default async function handler(request: Request): Promise<Response> {
    if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method Not Allowed' }), { status: 405 });
    }

    try {
        const { contents, config, model } = await request.json() as any;
        const useIncremental = config?.useIncrementalSchema || false;

        // Server-side Key Access (Secure)
        const apiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

        if (!apiKey) {
            console.error("Server Configuration Error: API Key is missing via process.env");
            return new Response(JSON.stringify({ error: 'Server Configuration Error: API Key missing' }), { status: 500 });
        }

        const ai = new GoogleGenAI({ apiKey: apiKey });

        const streamResult = await ai.models.generateContentStream({
            model: model || "gemini-3-flash-preview",
            contents: contents,
            config: {
                systemInstruction: config?.systemInstruction,
                responseMimeType: "application/json",
                // Select schema based on frontend request
                responseSchema: useIncremental ? incrementalCircuitSchema : circuitSchema,
            },
        });

        // Create a ReadableStream to send data chunks to the client as they arrive
        const stream = new ReadableStream({
            async start(controller) {
                try {
                    const source = (streamResult as any).stream || streamResult;
                    for await (const chunk of source) {
                        const text = chunk.text();
                        if (text) {
                            controller.enqueue(new TextEncoder().encode(text));
                        }
                    }
                    controller.close();
                } catch (err) {
                    controller.error(err);
                }
            },
        });

        return new Response(stream, {
            status: 200,
            headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'Transfer-Encoding': 'chunked',
            }
        });

    } catch (error: any) {
        console.error("API Generation Error:", error);
        return new Response(JSON.stringify({ error: error.message || 'Internal Server Error' }), { status: 500 });
    }
}
