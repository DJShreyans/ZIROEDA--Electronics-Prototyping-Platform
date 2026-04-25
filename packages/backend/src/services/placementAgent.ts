
import { CircuitComponent, WokwiConnection, STATIC_COMPONENT_DATA } from "@ziroeda/shared";
import {
    TYPE_CATEGORIES,
    GRID_SIZE,
    HUB_X,
    HUB_Y,
    FIRST_COL_GAP,
    COL_SPACING,
    MAX_PER_COL,
    RESISTOR_GAP,
    VERTICAL_BUFFER
} from "./layoutConfig.js";

/**
 * Helper to get the local (x,y) of a specific pin on a component type.
 * Handles normalization (e.g. D13 -> 13).
 */
function getPinOffset(type: string, pinName: string): { x: number, y: number } {
    const spec = STATIC_COMPONENT_DATA[type] || STATIC_COMPONENT_DATA['wokwi-arduino-uno'];

    // Normalize pinName (remove D prefix if Arduino to match static data)
    let cleanName = pinName;
    if (type.includes('arduino')) {
        cleanName = cleanName.replace(/^D(\d+)$/i, '$1');
    }

    const pin = spec.pins.find((p: any) =>
        p.name === pinName ||
        p.name === cleanName ||
        p.name.toUpperCase() === cleanName.toUpperCase()
    );

    // Default to center if pin not found
    if (!pin) return { x: spec.width / 2, y: spec.height / 2 };
    return { x: pin.x, y: pin.y };
}

interface LayoutItem {
    comp: CircuitComponent;
    idealY: number;
    height: number;
    width: number;
    hasResistor?: boolean;
    resistorId?: string;
}

/**
 * Main Layout Engine
 */
export const optimizePlacement = async (
    components: CircuitComponent[],
    connections: WokwiConnection[],
    existingComponents: CircuitComponent[] = []
): Promise<CircuitComponent[]> => {

    // 1. Identify Hub
    const hub = components.find(c => TYPE_CATEGORIES[c.type] === 'HUB');

    // If no hub, return components as-is
    if (!hub) return components;

    // Clone to avoid mutation side-effects during calculation
    const layout = components.map(c => ({ ...c }));
    const layoutHub = layout.find(c => c.id === hub.id)!;

    // --- PATENTABLE LOGIC: INCREMENTAL PRESERVATION ---
    // Identify which components are "Fixed" (Existing & User-Moved) vs "Mobile" (New)
    const fixedIds = new Set<string>();

    // Build a map of occupied grid cells to prevent collision
    const occupiedCells = new Set<string>();
    const markOccupied = (x: number, y: number, w: number, h: number) => {
        // Mark cells in intervals of GRID_SIZE
        for (let cx = x; cx < x + w; cx += GRID_SIZE) {
            for (let cy = y; cy < y + h; cy += GRID_SIZE) {
                occupiedCells.add(`${cx},${cy}`);
            }
        }
    };

    // 1. Process Existing Components
    layout.forEach(comp => {
        const existing = existingComponents.find(e => e.id === comp.id);

        // If component exists and has valid coordinates (not 0,0), LOCK IT.
        if (existing && (existing.x !== 0 || existing.y !== 0)) {
            comp.x = existing.x;
            comp.y = existing.y;
            comp.rotation = existing.rotation;
            fixedIds.add(comp.id);

            const spec = STATIC_COMPONENT_DATA[comp.type] || { width: 100, height: 100 };
            markOccupied(comp.x, comp.y, spec.width, spec.height);
        }
    });

    // 2. Handle Hub Placement (Special Case)
    // Only force Hub to default if it wasn't already fixed/moved
    if (!fixedIds.has(layoutHub.id)) {
        layoutHub.x = HUB_X;
        layoutHub.y = HUB_Y;
        fixedIds.add(layoutHub.id);

        const hubSpec = STATIC_COMPONENT_DATA[layoutHub.type] || { width: 300, height: 200 };
        markOccupied(layoutHub.x, layoutHub.y, hubSpec.width, hubSpec.height);
    }

    const hubHeight = STATIC_COMPONENT_DATA[layoutHub.type]?.height || 200;
    const hubWidth = STATIC_COMPONENT_DATA[layoutHub.type]?.width || 300;

    // 3. Filter Categories for NEW components only
    // We determine ideal positions for ALL, but only apply to MOBILE ones.
    const passives = layout.filter(c => TYPE_CATEGORIES[c.type] === 'PASSIVE');

    // Helper: Find Y-coordinate of the pin on the Hub that this component connects to.
    // This logic runs for everyone to determine "Ideal Y", but we only move if not fixed.
    const findHubPinY = (compId: string): number | null => {
        // 1. Direct Connection?
        const directConn = connections.find(conn => {
            const [src, tgt] = conn;
            return (src.startsWith(compId) && tgt.startsWith(layoutHub.id)) ||
                (tgt.startsWith(compId) && src.startsWith(layoutHub.id));
        });

        if (directConn) {
            const hubPinPart = directConn[0].startsWith(layoutHub.id) ? directConn[0] : directConn[1];
            const pinName = hubPinPart.split(':')[1];
            const offset = getPinOffset(layoutHub.type, pinName);
            return layoutHub.y + offset.y;
        }

        // 2. Through a Passive? (Component -> Passive -> Hub)
        const passiveConn = connections.find(conn => {
            const [src, tgt] = conn;
            return (src.startsWith(compId) && passives.some(p => tgt.startsWith(p.id))) ||
                (tgt.startsWith(compId) && passives.some(p => src.startsWith(p.id)));
        });

        if (passiveConn) {
            const passiveId = passiveConn[0].startsWith(compId) ? passiveConn[1].split(':')[0] : passiveConn[0].split(':')[0];
            // Does this passive connect to Hub?
            const resistorToHub = connections.find(conn => {
                const [src, tgt] = conn;
                return (src.startsWith(passiveId) && tgt.startsWith(layoutHub.id)) ||
                    (tgt.startsWith(passiveId) && src.startsWith(layoutHub.id));
            });

            if (resistorToHub) {
                const hubPinPart = resistorToHub[0].startsWith(layoutHub.id) ? resistorToHub[0] : resistorToHub[1];
                const pinName = hubPinPart.split(':')[1];
                const offset = getPinOffset(layoutHub.type, pinName);
                return layoutHub.y + offset.y;
            }
        }

        return null;
    };

    /**
     * Distributes components in multiple columns (Grid) to prevent infinite vertical growth.
     * Only affects components NOT in fixedIds.
     */
    const distributeSide = (comps: CircuitComponent[], startX: number, direction: number) => {
        const mobileComps = comps.filter(c => !fixedIds.has(c.id));
        if (mobileComps.length === 0) return;

        const items: LayoutItem[] = mobileComps.map(comp => {
            const spec = STATIC_COMPONENT_DATA[comp.type] || { width: 100, height: 100 };
            const idealY = findHubPinY(comp.id) || (HUB_Y + hubHeight / 2);

            // Check for resistor
            let resistorId: string | undefined;
            const rConn = connections.find(conn =>
                (conn[0].startsWith(comp.id) && passives.some(p => conn[1].startsWith(p.id))) ||
                (conn[1].startsWith(comp.id) && passives.some(p => conn[0].startsWith(p.id)))
            );
            if (rConn) {
                resistorId = rConn[0].startsWith(comp.id) ? rConn[1].split(':')[0] : rConn[0].split(':')[0];
            }

            return {
                comp,
                idealY,
                height: spec.height,
                width: spec.width,
                hasResistor: !!resistorId,
                resistorId
            };
        });

        // 1. Sort by ideal Y to align with pins
        items.sort((a, b) => a.idealY - b.idealY);

        // 2. Chunk into columns
        const chunkedItems: LayoutItem[][] = [];
        for (let i = 0; i < items.length; i += MAX_PER_COL) {
            chunkedItems.push(items.slice(i, i + MAX_PER_COL));
        }

        chunkedItems.forEach((chunk, colIndex) => {
            // Calculate Column X
            let colX = startX + (colIndex * COL_SPACING * direction);

            // Simple collision avoidance for columns: if logic places it on top of something, shift X
            // (This is a naive heuristic but better than overlap)
            // ideally we'd scan occupiedCells, but for now we trust the white-space zones.

            // Vertical stacking
            let startY = HUB_Y; // Default top alignment for simpler stacking

            chunk.forEach(item => {
                const spec = STATIC_COMPONENT_DATA[item.comp.type] || { width: 100, height: 100 };

                // Scan downward for a free spot
                let placed = false;
                let testY = startY;

                // Try to find a slot that isn't occupied
                // Limit retries to prevent infinite loop
                let safety = 0;
                while (!placed && safety < 100) {
                    // Check collision
                    let collides = false;
                    // Sample 4 corners + center to check against occupiedCells
                    const points = [
                        { x: colX, y: testY },
                        { x: colX + item.width, y: testY },
                        { x: colX, y: testY + item.height },
                        { x: colX + item.width, y: testY + item.height },
                        { x: colX + item.width / 2, y: testY + item.height / 2 }
                    ];

                    for (const p of points) {
                        const gx = Math.round(p.x / GRID_SIZE) * GRID_SIZE;
                        const gy = Math.round(p.y / GRID_SIZE) * GRID_SIZE;
                        if (occupiedCells.has(`${gx},${gy}`)) {
                            collides = true;
                            break;
                        }
                    }

                    if (!collides) {
                        item.comp.x = Math.round(colX / GRID_SIZE) * GRID_SIZE;
                        item.comp.y = Math.round(testY / GRID_SIZE) * GRID_SIZE;
                        markOccupied(item.comp.x, item.comp.y, item.width, item.height);
                        placed = true;
                    } else {
                        testY += GRID_SIZE * 2; // Shift down
                    }
                    safety++;
                }

                // Fallback if super constrained
                if (!placed) {
                    item.comp.x = Math.round(colX / GRID_SIZE) * GRID_SIZE;
                    item.comp.y = Math.round(testY / GRID_SIZE) * GRID_SIZE;
                }

                // Handle New Resistor Placement (if resistor is also new)
                if (item.hasResistor && item.resistorId && !fixedIds.has(item.resistorId)) {
                    const res = layout.find(r => r.id === item.resistorId);
                    if (res) {
                        const rSpec = STATIC_COMPONENT_DATA[res.type] || { width: 60, height: 20 };
                        if (direction === 1) {
                            res.x = item.comp.x - RESISTOR_GAP;
                        } else {
                            res.x = item.comp.x + item.width + 40;
                        }
                        res.y = item.comp.y + (item.height / 2) - (rSpec.height / 2);
                        res.rotation = 0;
                        markOccupied(res.x, res.y, rSpec.width, rSpec.height);
                    }
                }

                // Move startY for next item in chunk
                startY = item.comp.y + item.height + VERTICAL_BUFFER;
            });
        });
    };

    // 4. Distribute Inputs (Left of Hub)
    const inputs = layout.filter(c => TYPE_CATEGORIES[c.type] === 'INPUT');
    distributeSide(inputs, HUB_X - FIRST_COL_GAP, -1);

    // 5. Distribute Outputs (Right of Hub)
    const outputs = layout.filter(c => TYPE_CATEGORIES[c.type] === 'OUTPUT');
    distributeSide(outputs, HUB_X + hubWidth + FIRST_COL_GAP, 1);

    // 6. Cleanup Orphan/Unknown (ONLY IF MOBILE)
    const unknownComponents = layout.filter(c => !TYPE_CATEGORIES[c.type] && !fixedIds.has(c.id));
    let unknownX = HUB_X - FIRST_COL_GAP;
    let unknownY = HUB_Y + hubHeight + 200;

    unknownComponents.forEach(c => {
        const spec = STATIC_COMPONENT_DATA[c.type] || { width: 100, height: 100 };
        c.x = unknownX;
        c.y = unknownY;
        markOccupied(c.x, c.y, spec.width, spec.height);
        unknownY += spec.height + VERTICAL_BUFFER;
    });

    // Also catch Passives that didn't get placed with their parent (and aren't fixed)
    const newOrphanPassives = passives.filter(p => p.x === 0 && p.y === 0 && !fixedIds.has(p.id));
    let orphanY = HUB_Y + hubHeight + 100;
    newOrphanPassives.forEach(r => {
        r.x = HUB_X + 100;
        r.y = orphanY;
        orphanY += 40;
    });

    return layout;
};
