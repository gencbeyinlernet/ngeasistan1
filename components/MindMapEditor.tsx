import React, { useState, useRef, useEffect } from 'react';
import { MindMapData } from '../types';
import { ChevronRight, ChevronDown, Plus, Trash2, Palette } from 'lucide-react';
import { NODE_COLORS } from '../constants';

interface MindMapEditorProps {
  node: MindMapData;
  onUpdate: (updatedNode: MindMapData) => void;
  onDelete: (nodeId: string) => void;
  depth?: number;
  readOnly?: boolean;
}

const MindMapEditor: React.FC<MindMapEditorProps> = ({ node, onUpdate, onDelete, depth = 0, readOnly = false }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (readOnly) return;
    onUpdate({ ...node, name: e.target.value });
  };

  const handleColorChange = (color: string) => {
    if (readOnly) return;
    onUpdate({ ...node, color: color });
    setShowColorPicker(false);
  };

  const handleAddChild = () => {
    if (readOnly) return;
    const newChild: MindMapData = {
      id: crypto.randomUUID(),
      name: 'Yeni Adım',
      children: [],
      collapsed: false,
      color: node.color || NODE_COLORS[0],
    };
    onUpdate({
      ...node,
      children: [...(node.children || []), newChild],
    });
    setIsOpen(true);
  };

  const handleUpdateChild = (childIndex: number, updatedChild: MindMapData) => {
    const newChildren = [...(node.children || [])];
    newChildren[childIndex] = updatedChild;
    onUpdate({ ...node, children: newChildren });
  };

  const handleDeleteChild = (childId: string) => {
    if (readOnly) return;
    const newChildren = (node.children || []).filter((c) => c.id !== childId);
    onUpdate({ ...node, children: newChildren });
  };

  // Close color picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowColorPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasChildren = node.children && node.children.length > 0;
  const nodeColor = node.color || '#6366f1'; 

  return (
    <div className="select-none relative">
      <div
        className={`flex items-center group py-2 pr-2 rounded-lg transition-all border border-transparent mb-1 ${
            !readOnly ? 'hover:border-gray-200 hover:shadow-sm' : 'hover:bg-gray-100/50'
        } ${
          depth === 0 ? 'bg-white shadow-sm border-gray-200' : ''
        }`}
        style={{ 
          paddingLeft: depth === 0 ? '0.5rem' : `${depth * 1.5}rem`,
          borderLeft: `4px solid ${nodeColor}`,
          backgroundColor: depth > 0 ? `${nodeColor}10` : undefined
        }}
      >
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`mr-2 p-1 rounded-md hover:bg-black/5 text-gray-500 transition-opacity ${
            hasChildren ? 'opacity-100' : 'opacity-0 cursor-default'
          }`}
          aria-hidden={!hasChildren}
        >
          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>

        {/* Color Indicator / Picker Toggle */}
        <div className="relative mr-2" ref={pickerRef}>
            <button 
                onClick={() => !readOnly && setShowColorPicker(!showColorPicker)}
                disabled={readOnly}
                className={`p-1.5 rounded-md text-gray-400 transition-colors ${readOnly ? 'cursor-default' : 'hover:bg-black/5 hover:text-gray-600'}`}
                title={readOnly ? "Renk" : "Renk Değiştir"}
            >
                <div className="w-4 h-4 rounded-full shadow-sm ring-1 ring-black/10" style={{ backgroundColor: nodeColor }}></div>
            </button>
            
            {showColorPicker && !readOnly && (
                <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-gray-200 shadow-xl rounded-lg p-2 w-48 flex flex-wrap gap-1">
                    {NODE_COLORS.map(c => (
                        <button
                            key={c}
                            onClick={() => handleColorChange(c)}
                            className="w-6 h-6 rounded-full hover:scale-110 transition-transform ring-1 ring-black/5"
                            style={{ backgroundColor: c }}
                            title={c}
                        />
                    ))}
                </div>
            )}
        </div>

        <div className="flex-1 flex items-center">
          <input
            type="text"
            value={node.name}
            onChange={handleNameChange}
            readOnly={readOnly}
            className={`bg-transparent w-full focus:outline-none px-1 py-0.5 text-sm transition-colors ${
              depth === 0 ? 'font-bold text-gray-900 text-lg' : 'text-gray-700 font-medium'
            } ${readOnly ? 'cursor-default focus:ring-0' : 'focus:border-b-2'}`}
            style={{ borderColor: showColorPicker ? nodeColor : 'transparent' }} 
            placeholder="Başlık..."
          />
        </div>

        {/* Action Buttons - Only show if NOT readOnly */}
        {!readOnly && (
            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-all duration-200 gap-1 ml-2">
            <button
                onClick={handleAddChild}
                className="w-7 h-7 flex items-center justify-center bg-white border border-gray-200 text-green-600 hover:bg-green-50 hover:border-green-200 rounded-md shadow-sm transition-all"
                title="Alt Adım Ekle"
            >
                <Plus size={16} />
            </button>
            {depth > 0 && (
                <button
                onClick={() => onDelete(node.id)}
                className="w-7 h-7 flex items-center justify-center bg-white border border-gray-200 text-red-500 hover:bg-red-50 hover:border-red-200 rounded-md shadow-sm transition-all"
                title="Sil"
            >
                <Trash2 size={16} />
                </button>
            )}
            </div>
        )}
      </div>

      {hasChildren && isOpen && (
        <div className="flex flex-col ml-4">
            {/* Guide line for children */}
            <div className="absolute left-0 top-0 bottom-0 w-px bg-gray-200" style={{ left: `${(depth * 1.5) + 14}px` }}></div>
          {node.children!.map((child, index) => (
            <MindMapEditor
              key={child.id}
              node={child}
              onUpdate={(updated) => handleUpdateChild(index, updated)}
              onDelete={handleDeleteChild}
              depth={depth + 1}
              readOnly={readOnly}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MindMapEditor;
