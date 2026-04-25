
import type { ProjectState, ChatMessage, TabType } from "@ziroeda/shared";
import { generateBrief } from "./blueprintService.js";
import { generateCircuitDesign } from "./geminiService.js";
import { generateCadDesign } from "./cadService.js";
import { handleFabricateRequest } from "./fabricateService.js";

// Re-export types for server.ts
export { ProjectState, ChatMessage, TabType };
export const createInitialProjectState = (): ProjectState => ({
    brief: {
        title: '', description: '', useCases: [], inputs: [], outputs: [],
        behavior: [], constraints: [], isReady: false
    },
    projectName: 'New Project',
    activeTab: 'idea',
    circuit: { components: [], connections: [], code: '' },
    cad: { scadCode: '', parameters: [], components: [] },
    lastUpdated: new Date().toISOString()
});

export default class ZiroUnifiedAI {
    private apiKey: string;

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async processMessage(
        message: string,
        history: ChatMessage[],
        state: ProjectState
    ): Promise<{
        response: string;
        toolCalls: any[];
        stateUpdates: Partial<ProjectState>;
        switchToTab?: TabType;
    }> {
        // 1. Differentiate based on Active Tab
        const activeTab = state.activeTab || 'idea';

        // 2. Dispatch to appropriate service
        if (activeTab === 'circuit') {
            return this.handleCircuitRequest(history, state);
        } else if (activeTab === '3d') {
            return this.handleCadRequest(history, state);
        } else if (activeTab === 'fabricate') {
            return this.handleFabricationRequest(history, state);
        } else {
            // Idea/Logic Tab
            return this.handleIdeaRequest(history, state);
        }
    }

    private async handleIdeaRequest(history: ChatMessage[], state: ProjectState) {
        try {
            const cleanHistory = history.map(h => ({
                role: h.role,
                content: h.content || ''
            }));
            const brief = await generateBrief(cleanHistory);

            if (!brief) {
                return {
                    response: "I'm listening. Tell me more about your idea so I can draft a blueprint.",
                    toolCalls: [],
                    stateUpdates: {}
                };
            }

            return {
                response: brief.consultation || `I've updated the blueprint for **${brief.title}**. Review the details and let me know if we should switch to the Circuit tab to start building!`,
                toolCalls: [{
                    name: 'update_blueprint',
                    status: 'completed',
                    result: 'Blueprint generated'
                }],
                stateUpdates: {
                    brief: brief,
                    projectName: brief.title || state.projectName
                }
            };
        } catch (error: any) {
            console.error("Blueprint generation error:", error);
            throw new Error(`Blueprint AI Error: ${error.message}`);
        }
    }

    private async handleCircuitRequest(history: ChatMessage[], state: ProjectState) {
        try {
            // Convert WireConnection (Object) to WokwiConnection (Tuple) for Gemini Service
            const wokwiConnections: any[] = state.circuit.connections.map(c =>
                [c.from, c.to, c.color]
            );

            const result = await generateCircuitDesign(
                history,
                state.circuit.components,
                wokwiConnections,
                state.brief
            );

            // Convert back to WireConnection for State
            const wireConnections = result.design.connections ? result.design.connections.map((c: any) => ({
                from: c[0],
                to: c[1],
                color: c[2]
            })) : [];

            return {
                response: result.design.explanation,
                toolCalls: [{
                    name: 'update_circuit',
                    status: 'completed',
                    result: 'Circuit updated'
                }],
                stateUpdates: {
                    projectName: result.design.projectName,
                    circuit: {
                        components: result.design.components,
                        connections: wireConnections,
                        code: result.design.arduinoCode
                    }
                }
            };
        } catch (error: any) {
            console.error("Circuit generation error:", error);
            throw new Error(`Circuit AI Error: ${error.message}`);
        }
    }

    private async handleCadRequest(history: ChatMessage[], state: ProjectState) {
        try {
            const result = await generateCadDesign(history, state);

            return {
                response: result.response,
                toolCalls: [{
                    name: 'update_3d_model',
                    status: 'completed',
                    result: 'Model updated'
                }],
                stateUpdates: {
                    cad: {
                        scadCode: result.scadCode,
                        parameters: result.parameters,
                        components: result.components
                    }
                }
            };
        } catch (error: any) {
            console.error("CAD generation error:", error);
            throw new Error(`CAD AI Error: ${error.message}`);
        }
    }

    private async handleFabricationRequest(history: ChatMessage[], state: ProjectState) {
        try {
            const cleanHistory = history.map(h => ({
                role: h.role,
                content: h.content || ''
            }));
            const response = await handleFabricateRequest(cleanHistory, state);

            return {
                response: response,
                toolCalls: [{
                    name: 'fabricate_help',
                    status: 'completed',
                    result: 'Assistance provided'
                }],
                stateUpdates: {}
            };
        } catch (error: any) {
            console.error("Fabrication assistance error:", error);
            throw new Error(`Fabrication AI Error: ${error.message}`);
        }
    }
}
