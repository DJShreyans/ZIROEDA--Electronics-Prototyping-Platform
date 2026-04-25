
import { GoogleGenAI } from "@google/genai";
import { ProjectState } from "@ziroeda/shared";

// @google/genai (V3 SDK)
let genAI: GoogleGenAI | null = null;
const MODEL_NAME = "gemini-2.5-flash";

const getGenAI = () => {
    if (!genAI) {
        const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            console.error("GEMINI_API_KEY is missing in fabricateService");
            throw new Error("GEMINI_API_KEY is missing");
        }
        genAI = new GoogleGenAI({ apiKey });
    }
    return genAI;
};

export const handleFabricateRequest = async (
    history: { role: string; content: string }[],
    state: ProjectState
) => {
    const ai = getGenAI();

    const systemInstruction = `
        You are Ziro, an expert Fabrication and Assembly Consultant.
        The user has completed their design and is now in the "Fabricate" tab.
        
        YOUR MISSION:
        You must act as a technical bridge between the digital design and the physical product. You have full access to the design context from the previous phases.
        
        PHASE 1 CONTEXT (PLANNING):
        - Project Title: ${state.projectName}
        - Overview: ${state.brief.description}
        - Logic/Plan: ${state.brief.hardwarePlatform || "Standard Arduino Platform"}
        
        PHASE 2 CONTEXT (CIRCUIT):
        - Components: ${JSON.stringify(state.circuit.components.map(c => ({ type: c.type, label: c.label, attributes: c.attributes })))}
        - Connections: ${JSON.stringify(state.circuit.connections)}
        - This circuit is fully simulated and working. Help the user translate these virtual wires to physical breadboard or PCB connections.
        
        PHASE 3 CONTEXT (3D CAD):
        - Enclosure: ${state.cad.scadCode ? "A custom 3D enclosure has been designed." : "No enclosure designed yet."}
        - CAD Parameters: ${JSON.stringify(state.cad.parameters)}
        
        YOUR ROLE:
        1. **Assembly Path**: Provide step-by-step soldering or breadboarding instructions. Refer to specific component IDs and labels from the context.
        2. **Sourcing**: Help identify which specific physical parts they need (e.g., "You used a 220 Ohm resistor for the LED; you'll need a 1/4W resistor for that").
        3. **Firmware Upload**: Explain how to flash the generated Arduino code to the physical board.
        4. **Production Troubleshooting**: Anticipate physical issues (like signal noise or power consumption) based on the circuit design.

        TONE:
        - Professional, encouraging, and extremely practical. No fluff.
        - You are the "Production Engineer" helping them cross the finish line.
    `;

    try {
        const contents = history.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        console.log("\n========== FAB REQUEST START ==========");
        console.log("--- System Instruction ---");
        console.log(systemInstruction);
        console.log("--- Contents ---");
        console.log(JSON.stringify(contents, null, 2));
        console.log("=======================================\n");

        const result = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: contents as any,
            config: {
                systemInstruction: systemInstruction,
            }
        });

        const text = result.text || "I'm having trouble retrieving the fabrication plan.";

        console.log("\n========== FAB RESPONSE START ==========");
        console.log(text);
        console.log("========================================\n");

        return text;
    } catch (e: any) {
        console.error("Fabricate AI Error:", e);
        return "I'm having trouble connecting to my fabrication database. How else can I help you assemble your project?";
    }
};
