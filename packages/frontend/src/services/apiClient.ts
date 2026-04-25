/**
 * @file apiClient.ts
 * @description Simple API client for calling the ZiroEDA backend
 */

import { ChatMessage, CircuitComponent, WokwiConnection, DesignResponse } from '@ziroeda/shared';

// Backend URL - uses environment variable in production, localhost in dev
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

export interface GenerateResult {
    design: DesignResponse;
    error?: string;
}

/**
 * Calls the backend API to generate a circuit design
 */
export const generateCircuitDesign = async (
    history: ChatMessage[],
    currentComponents: CircuitComponent[],
    currentConnections: WokwiConnection[]
): Promise<GenerateResult> => {
    try {
        const response = await fetch(`${BACKEND_URL}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                history,
                currentComponents,
                currentConnections
            })
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(errData.error || `API Error: ${response.status}`);
        }

        const data = await response.json();

        return {
            design: {
                explanation: data.explanation || "",
                projectName: data.projectName,
                arduinoCode: data.arduinoCode || "",
                components: data.components || [],
                connections: data.connections || []
            }
        };
    } catch (error: any) {
        console.error('[API Client] Error:', error.message);
        return {
            design: {
                explanation: "",
                arduinoCode: "",
                components: [],
                connections: []
            },
            error: error.message
        };
    }
};

/**
 * Check backend health
 */
export const checkBackendHealth = async (): Promise<boolean> => {
    try {
        const response = await fetch(`${BACKEND_URL}/health`);
        return response.ok;
    } catch {
        return false;
    }
};
