
import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { ProjectState, ChatMessage } from "@ziroeda/shared";

const MODEL_NAME = "gemini-2.5-flash";

const CAD_INSTRUCTION = `
You are an expert 3D CAD Designer specializing in OpenSCAD and Enclosure Design for Electronics.

**CORE DIRECTIVE:**
- Generate valid, parametric OpenSCAD code for 3D enclosures.
- Your design MUST fit the electronic components provided in the context.
- Ensure the code is syntactically correct and renders without errors.

**OUTPUT STRUCTURE:**
- "explanation": Brief explanation of the design decisions.
- "scadCode": The full OpenSCAD source code.

**DESIGN RULES:**
- Use '$fn = 64;' or higher for smooth circles.
- Write clean, modular code using 'module Name() { ... }' for each distinct part (e.g., 'module Lid()', 'module Body()').
- Parametrize dimensions (e.g., box_width = 100;) at the TOP of the file.
- Use explicit variable assignments for parameters so they can be parsed easily.
- Add comments explaining sections of the code.
`;

const cadSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        explanation: { type: Type.STRING },
        scadCode: { type: Type.STRING, description: "Full OpenSCAD code" }
    },
    required: ["explanation", "scadCode"]
};

export interface CadServiceResult {
    response: string;
    scadCode: string;
    parameters: any[];
    components: any[];
}

export const generateCadDesign = async (
    history: ChatMessage[],
    projectState: ProjectState
): Promise<CadServiceResult> => {
    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

    const ai = new GoogleGenAI({ apiKey });

    // Extract component dimensions/types to help the AI size the box
    const componentContext = projectState.circuit.components.map(c =>
        `${c.type} (ID: ${c.id}) at [${c.x}, ${c.y}] rotation ${c.rotation}`
    ).join('\n');

    const stateContext = `
CONTEXT:
Current SCAD Code:
${projectState.cad.scadCode || "// No existing code"}

Circuit Components to Enclose:
${componentContext || "No components yet"}
`;

    const contents = history.map((msg, idx) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{
            text: idx === history.length - 1 && msg.role === 'user'
                ? `${stateContext}\n\nUser Request: ${msg.content || msg.text || ''}`
                : (msg.content || msg.text || '')
        }]
    }));

    // Generate
    console.log("\n========== CAD REQUEST START ==========");
    console.log("--- System Instruction ---");
    console.log(CAD_INSTRUCTION);
    console.log("--- Contents ---");
    console.log(JSON.stringify(contents, null, 2));
    console.log("=======================================\n");

    const result = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: contents as any,
        config: {
            systemInstruction: CAD_INSTRUCTION,
            responseMimeType: "application/json",
            responseSchema: cadSchema,
        }
    });

    const text = result.text;

    console.log("\n========== CAD RESPONSE START ==========");
    console.log(text);
    console.log("========================================\n");

    if (!text) throw new Error("No response from CAD AI");

    const data = JSON.parse(text);

    return {
        response: data.explanation,
        scadCode: data.scadCode,
        parameters: [], // Frontend will parse from code
        components: []  // Frontend will parse from code
    };
};
