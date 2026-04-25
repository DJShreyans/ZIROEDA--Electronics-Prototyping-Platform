import ELK, { ElkNode, ElkExtendedEdge } from 'elkjs/lib/elk.bundled.js';

const elk = new ELK();

// ELK layout options for left-to-right hierarchical layout
const elkOptions = {
    'elk.algorithm': 'layered',
    'elk.direction': 'RIGHT',
    'elk.spacing.nodeNode': '50',
    'elk.layered.spacing.nodeNodeBetweenLayers': '100',
    'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
    'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
};

export interface LayoutNode {
    id: string;
    width: number;
    height: number;
    parentId?: string;
    data?: any;
}

export interface LayoutEdge {
    id: string;
    source: string;
    target: string;
}

export interface LayoutResult {
    nodes: Array<{ id: string; x: number; y: number; width: number; height: number; data?: any }>;
    edges: Array<{ id: string; source: string; target: string }>;
}

/**
 * Uses ELK to automatically layout nodes and edges
 * Returns positioned nodes that can be used with React Flow
 */
export async function layoutWithElk(
    nodes: LayoutNode[],
    edges: LayoutEdge[]
): Promise<LayoutResult> {
    // Separate parent nodes (groups) and child nodes
    const parentNodes = nodes.filter(n => !n.parentId);
    const childNodes = nodes.filter(n => n.parentId);

    // Build ELK graph structure
    const elkGraph: ElkNode = {
        id: 'root',
        layoutOptions: elkOptions,
        children: parentNodes.map(parent => {
            const children = childNodes.filter(c => c.parentId === parent.id);
            return {
                id: parent.id,
                width: parent.width,
                height: parent.height,
                layoutOptions: {
                    'elk.padding': '[top=40,left=20,bottom=20,right=20]',
                },
                children: children.map(child => ({
                    id: child.id,
                    width: child.width,
                    height: child.height,
                })),
            };
        }),
        edges: edges.map(edge => ({
            id: edge.id,
            sources: [edge.source],
            targets: [edge.target],
        })) as ElkExtendedEdge[],
    };

    // Also add standalone nodes (no parent)
    const standaloneNodes = nodes.filter(n => !n.parentId && !parentNodes.some(p => childNodes.some(c => c.parentId === n.id)));

    // Run ELK layout
    const layoutedGraph = await elk.layout(elkGraph);

    // Extract positioned nodes
    const positionedNodes: LayoutResult['nodes'] = [];

    layoutedGraph.children?.forEach(parentNode => {
        const originalParent = nodes.find(n => n.id === parentNode.id);

        // Add parent node with position
        positionedNodes.push({
            id: parentNode.id,
            x: parentNode.x || 0,
            y: parentNode.y || 0,
            width: parentNode.width || 200,
            height: parentNode.height || 150,
            data: originalParent?.data,
        });

        // Add child nodes with absolute positions
        parentNode.children?.forEach(childNode => {
            const originalChild = nodes.find(n => n.id === childNode.id);
            positionedNodes.push({
                id: childNode.id,
                x: (parentNode.x || 0) + (childNode.x || 0),
                y: (parentNode.y || 0) + (childNode.y || 0),
                width: childNode.width || 150,
                height: childNode.height || 40,
                data: originalChild?.data,
            });
        });
    });

    return {
        nodes: positionedNodes,
        edges: edges,
    };
}

/**
 * Simple layout for flat nodes (no groups)
 */
export async function layoutFlatNodes(
    nodes: LayoutNode[],
    edges: LayoutEdge[]
): Promise<LayoutResult> {
    const elkGraph: ElkNode = {
        id: 'root',
        layoutOptions: elkOptions,
        children: nodes.map(node => ({
            id: node.id,
            width: node.width,
            height: node.height,
        })),
        edges: edges.map(edge => ({
            id: edge.id,
            sources: [edge.source],
            targets: [edge.target],
        })) as ElkExtendedEdge[],
    };

    const layoutedGraph = await elk.layout(elkGraph);

    const positionedNodes: LayoutResult['nodes'] = [];
    layoutedGraph.children?.forEach(node => {
        const original = nodes.find(n => n.id === node.id);
        positionedNodes.push({
            id: node.id,
            x: node.x || 0,
            y: node.y || 0,
            width: node.width || 150,
            height: node.height || 40,
            data: original?.data,
        });
    });

    return {
        nodes: positionedNodes,
        edges: edges,
    };
}
