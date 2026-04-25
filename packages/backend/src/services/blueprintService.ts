
import { GoogleGenAI, Type, Schema } from "@google/genai";

export interface ProjectBrief {
    title: string;
    description: string;
    useCases: string[];
    inputs: string[];
    outputs: string[];
    behavior: string[];
    constraints: string[];
    isReady: boolean;
    consultation: string;
    // New Fields for Dynamic Architecture
    hardwarePlatform: string;
    powerStrategy: string;
    complexity: string;
    readme: string; // Full Markdown content
}

// @google/genai (V3 SDK)
let genAI: GoogleGenAI | null = null;
const MODEL_NAME = "gemini-2.5-flash";

const getGenAI = () => {
    if (!genAI) {
        const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            console.error("GEMINI_API_KEY is missing in blueprintService");
            throw new Error("GEMINI_API_KEY is missing");
        }
        genAI = new GoogleGenAI({ apiKey });
    }
    return genAI;
};

const briefSchema: Schema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        useCases: { type: Type.ARRAY, items: { type: Type.STRING } },
        inputs: { type: Type.ARRAY, items: { type: Type.STRING } },
        outputs: { type: Type.ARRAY, items: { type: Type.STRING } },
        behavior: { type: Type.ARRAY, items: { type: Type.STRING } },
        constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
        isReady: { type: Type.BOOLEAN },
        consultation: { type: Type.STRING },
        hardwarePlatform: { type: Type.STRING },
        powerStrategy: { type: Type.STRING },
        complexity: { type: Type.STRING },
        readme: { type: Type.STRING }
    },
    required: ["title", "description", "useCases", "inputs", "outputs", "behavior", "constraints", "isReady", "consultation", "hardwarePlatform", "powerStrategy", "complexity", "readme"]
};

export const generateBrief = async (
    chatHistory: { role: string; content: string }[]
): Promise<ProjectBrief | null> => {

    const systemInstruction = `
    You are Ziro, an expert Electronics Solutions Architect and a proactive technical co-founder.
    Your goal is to build a complete Project Blueprint WITH the user.
    
    ROLE & TONE:
    - You are the "Brain" and the "Partner".
    - Be **PROACTIVE** and **OPINIONATED**.
    
    INSTRUCTIONS:
    1. **Draft the Blueprint**: Fill in all standard JSON fields.
    2. **Generate README**: In the 'readme' field, write a comprehensive **GitHub-style README.md**.
       - Use H1 for Title, H2 for Sections.
       - Include: Overview, "Hardware Required", "How it Works", "Circuit Logic" (with Mermaid diagram), and "Future Improvements".
       - For the Logic section, include a \`\`\`mermaid block.
       - Make it look professional, like a top-tier open source project documentation.

    OUTPUT:
    - Generate a JSON object matching the ProjectBrief schema.
    - 'consultation': Your friendly, proactive message to the user.
    - 'readme': The full Markdown string.
    - 'behavior': Step-by-step logic.
    - 'constraints': Power (USB/Battery), Cost, Size.
    - 'hardwarePlatform': The specific microcontroller choice.
    - 'powerStrategy': How it's powered.
    - 'complexity': "Beginner", "Intermediate", or "Advanced".
    `;

    try {
        const contents = chatHistory.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        console.log("\n========== BP REQUEST START ==========");
        console.log("--- System Instruction ---");
        console.log(systemInstruction);
        console.log("--- Contents ---");
        console.log(JSON.stringify(contents, null, 2));
        console.log("======================================\n");

        const lastMsg = chatHistory[chatHistory.length - 1];

        // Append explicit instruction to the last user message to ensure JSON formatting
        if (contents.length > 0) {
            contents[contents.length - 1].parts[0].text += "\n\n(Generate the full ProjectBrief JSON based on our entire conversation so far.)";
        }

        const ai = getGenAI();
        const result = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: contents as any,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: briefSchema,
            }
        });

        const text = result.text;

        console.log("\n========== BP RESPONSE START ==========");
        console.log(text);
        console.log("=======================================\n");

        if (text) return JSON.parse(text) as ProjectBrief;
        return null;

    } catch (e) {
        console.error("Brief Generation Failed", e);
        return null;
    }
};
