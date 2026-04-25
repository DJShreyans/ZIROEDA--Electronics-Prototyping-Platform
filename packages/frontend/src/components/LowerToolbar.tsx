import React from 'react';
import { Undo2, Redo2, Settings2, RotateCw, FlipVertical, FlipHorizontal, Trash2, Scan } from 'lucide-react';

interface LowerToolbarProps {
  selectedComponentId: string | null;
  selectedWireIndex?: string | null;
  isSimulating?: boolean;
  onDelete: () => void;
  onRotate: () => void;
  onFlipHorizontal: () => void;
  onFlipVertical: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onProperties: () => void;
  onFitToScreen: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isReadOnly?: boolean;
}

const LowerToolbar: React.FC<LowerToolbarProps> = ({
  selectedComponentId,
  selectedWireIndex,
  isSimulating,
  onDelete,
  onRotate,
  onFlipHorizontal,
  onFlipVertical,
  onUndo,
  onRedo,
  onProperties,
  onFitToScreen,
  canUndo,
  canRedo,
  isReadOnly
}) => {

  const hasSelection = !!selectedComponentId || !!selectedWireIndex;

  const ToolbarButton = ({
    icon: Icon,
    label,
    onClick,
    disabled = false,
    variant = 'default'
  }: {
    icon: any,
    label: string,
    onClick?: () => void,
    disabled?: boolean,
    variant?: 'default' | 'danger'
  }) => (
    <div className="relative group">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200 border ${disabled
          ? 'bg-[#2D2D2D]/30 text-[#3B3B3B] border-transparent cursor-not-allowed'
          : variant === 'danger'
            ? 'bg-[#2D2D2D] text-[#EF4444] border-[#3B3B3B] hover:bg-[#EF4444]/20 hover:border-[#EF4444]/50'
            : 'bg-[#2D2D2D] text-[#949494] border-[#3B3B3B] hover:text-white hover:bg-[#3B3B3B] hover:border-[#5A5A5A]'
          }`}
        title={label}
      >
        <Icon className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center justify-center pointer-events-none">
      <div className="flex items-center gap-1.5 p-2 bg-[#191A1A]/90 backdrop-blur-md border border-[#3B3B3B] rounded-2xl shadow-2xl pointer-events-auto">

        {/* View Controls */}
        <div className="flex items-center gap-1">
          <ToolbarButton
            icon={Scan}
            label="Fit to Screen"
            onClick={onFitToScreen}
          />
        </div>

        <div className="w-px h-6 bg-[#3B3B3B] mx-1" />

        {/* History Controls */}
        <div className="flex items-center gap-1">
          <ToolbarButton
            icon={Undo2}
            label="Undo"
            onClick={onUndo}
            disabled={!canUndo || isReadOnly}
          />
          <ToolbarButton
            icon={Redo2}
            label="Redo"
            onClick={onRedo}
            disabled={!canRedo || isReadOnly}
          />
        </div>

        <div className="w-px h-6 bg-[#3B3B3B] mx-1" />

        {/* Transform Controls */}
        <div className="flex items-center gap-1">
          <ToolbarButton
            icon={Settings2}
            label="Properties"
            disabled={!selectedComponentId || isSimulating || isReadOnly}
            onClick={onProperties}
          />
          <ToolbarButton
            icon={RotateCw}
            label="Rotate"
            disabled={!selectedComponentId || isSimulating || isReadOnly}
            onClick={onRotate}
          />
          <ToolbarButton
            icon={FlipHorizontal}
            label="Flip Horizontal"
            disabled={!selectedComponentId || isSimulating || isReadOnly}
            onClick={onFlipHorizontal}
          />
        </div>

        <div className="w-px h-6 bg-[#3B3B3B] mx-1" />

        {/* Delete Action */}
        <ToolbarButton
          icon={Trash2}
          label="Delete"
          variant="danger"
          disabled={!hasSelection || isSimulating || isReadOnly}
          onClick={onDelete}
        />

      </div>
    </div>
  );
};

export default LowerToolbar;
