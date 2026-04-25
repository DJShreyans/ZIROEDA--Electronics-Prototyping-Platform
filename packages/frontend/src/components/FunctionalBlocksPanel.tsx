
import React, { useState } from 'react';
import {
    Battery,
    Cpu,
    Wifi,
    Eye,
    Zap,
    Plus,
    ChevronRight,
    Thermometer,
    Gauge,
    Radio,
    Bluetooth,
    Monitor,
    Volume2,
    Lightbulb,
    RotateCw
} from 'lucide-react';

// Functional group types
export type FunctionalGroupType = 'power' | 'sensing' | 'processing' | 'communication' | 'output' | 'storage';

export interface FunctionalGroup {
    id: string;
    type: FunctionalGroupType;
    label: string;
    components: string[]; // Component IDs that belong to this group
    expanded: boolean;
}

// Available functional groups with their icons and suggested components
const functionalGroupDefinitions: {
    type: FunctionalGroupType;
    label: string;
    icon: React.ReactNode;
    description: string;
    suggestedComponents: string[];
}[] = [
        {
            type: 'power',
            label: 'Power',
            icon: <Battery className="w-5 h-5" />,
            description: 'Power supply, battery, regulators',
            suggestedComponents: ['Battery', 'Voltage Regulator', 'Charge Controller', 'Solar Panel', 'USB Power']
        },
        {
            type: 'sensing',
            label: 'Sensing',
            icon: <Eye className="w-5 h-5" />,
            description: 'Sensors and input devices',
            suggestedComponents: ['Temperature Sensor', 'Humidity Sensor', 'Motion Sensor', 'Light Sensor', 'Ultrasonic', 'GPS']
        },
        {
            type: 'processing',
            label: 'Processing',
            icon: <Cpu className="w-5 h-5" />,
            description: 'Microcontrollers and processors',
            suggestedComponents: ['Arduino Uno', 'ESP32', 'Raspberry Pi', 'STM32', 'ATtiny']
        },
        {
            type: 'communication',
            label: 'Communication',
            icon: <Wifi className="w-5 h-5" />,
            description: 'Wireless and wired communication',
            suggestedComponents: ['WiFi Module', 'Bluetooth', 'LoRa', 'GSM', 'Ethernet', 'I2C Bus']
        },
        {
            type: 'output',
            label: 'Output',
            icon: <Zap className="w-5 h-5" />,
            description: 'Displays, motors, actuators',
            suggestedComponents: ['LCD Display', 'OLED', 'LED', 'DC Motor', 'Servo', 'Buzzer', 'Relay']
        },
        {
            type: 'storage',
            label: 'Storage',
            icon: <Monitor className="w-5 h-5" />,
            description: 'Data storage and memory',
            suggestedComponents: ['SD Card', 'EEPROM', 'Flash Memory']
        }
    ];

interface FunctionalBlocksPanelProps {
    groups: FunctionalGroup[];
    onAddGroup: (type: FunctionalGroupType) => void;
    onRemoveGroup: (id: string) => void;
    onToggleExpand: (id: string) => void;
    onSelectGroup: (id: string) => void;
    selectedGroupId: string | null;
}

const FunctionalBlocksPanel: React.FC<FunctionalBlocksPanelProps> = ({
    groups,
    onAddGroup,
    onRemoveGroup,
    onToggleExpand,
    onSelectGroup,
    selectedGroupId
}) => {
    const [showAddMenu, setShowAddMenu] = useState(false);

    const getGroupStyle = (type: FunctionalGroupType) => {
        switch (type) {
            case 'power':
                return 'border-yellow-500/30 bg-yellow-500/5';
            case 'sensing':
                return 'border-green-500/30 bg-green-500/5';
            case 'processing':
                return 'border-blue-500/30 bg-blue-500/5';
            case 'communication':
                return 'border-purple-500/30 bg-purple-500/5';
            case 'output':
                return 'border-orange-500/30 bg-orange-500/5';
            case 'storage':
                return 'border-cyan-500/30 bg-cyan-500/5';
            default:
                return 'border-gray-500/30 bg-gray-500/5';
        }
    };

    const getIconColor = (type: FunctionalGroupType) => {
        switch (type) {
            case 'power': return 'text-yellow-400';
            case 'sensing': return 'text-green-400';
            case 'processing': return 'text-blue-400';
            case 'communication': return 'text-purple-400';
            case 'output': return 'text-orange-400';
            case 'storage': return 'text-cyan-400';
            default: return 'text-gray-400';
        }
    };

    const getGroupDefinition = (type: FunctionalGroupType) => {
        return functionalGroupDefinitions.find(g => g.type === type);
    };

    return (
        <div className="h-full flex flex-col bg-dark-900 border-r border-dark-700">
            {/* Header */}
            <div className="p-4 border-b border-dark-700">
                <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wider">Functional Groups</h2>
                <p className="text-xs text-gray-500 mt-1">Define your system architecture</p>
            </div>

            {/* Groups List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {groups.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <Cpu className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">No groups yet</p>
                        <p className="text-xs">Add functional groups below</p>
                    </div>
                ) : (
                    groups.map((group) => {
                        const definition = getGroupDefinition(group.type);
                        return (
                            <div
                                key={group.id}
                                onClick={() => onSelectGroup(group.id)}
                                className={`
                  border-2 border-dashed rounded-lg p-3 cursor-pointer transition-all duration-200
                  ${getGroupStyle(group.type)}
                  ${selectedGroupId === group.id ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-dark-900' : 'hover:border-opacity-60'}
                `}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className={getIconColor(group.type)}>
                                            {definition?.icon}
                                        </span>
                                        <span className="text-sm font-medium text-gray-200">{group.label}</span>
                                    </div>
                                    <ChevronRight
                                        className={`w-4 h-4 text-gray-500 transition-transform ${group.expanded ? 'rotate-90' : ''}`}
                                        onClick={(e) => { e.stopPropagation(); onToggleExpand(group.id); }}
                                    />
                                </div>

                                {group.expanded && (
                                    <div className="mt-2 pl-7 space-y-1">
                                        {group.components.length > 0 ? (
                                            group.components.map((comp, idx) => (
                                                <div key={idx} className="text-xs text-gray-400 flex items-center gap-1">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
                                                    {comp}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-xs text-gray-500 italic">No components yet</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* Add Group Button */}
            <div className="p-3 border-t border-dark-700 relative">
                <button
                    onClick={() => setShowAddMenu(!showAddMenu)}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-dark-800 hover:bg-dark-700 border border-dark-600 rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
                >
                    <Plus className="w-4 h-4" />
                    Add Functional Group
                </button>

                {/* Add Menu Dropdown */}
                {showAddMenu && (
                    <div className="absolute bottom-full left-3 right-3 mb-2 bg-dark-800 border border-dark-600 rounded-lg shadow-xl overflow-hidden z-10">
                        {functionalGroupDefinitions.map((def) => (
                            <button
                                key={def.type}
                                onClick={() => {
                                    onAddGroup(def.type);
                                    setShowAddMenu(false);
                                }}
                                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-dark-700 transition-colors text-left"
                            >
                                <span className={getIconColor(def.type)}>{def.icon}</span>
                                <div>
                                    <div className="text-sm text-gray-200">{def.label}</div>
                                    <div className="text-xs text-gray-500">{def.description}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FunctionalBlocksPanel;
