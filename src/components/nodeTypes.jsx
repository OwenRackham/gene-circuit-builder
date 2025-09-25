import React from 'react';
import { Handle, Position } from 'reactflow';

// Custom node component
const GeneNode = React.memo(({ data, selected }) => {
  const getNodeClasses = () => {
    let classes = 'w-16 h-16 rounded-full border-2 flex items-center justify-center text-sm font-medium transition-all duration-200';
    
    if (data.state === 'ON') {
      classes += ' bg-green-500 border-green-600 text-white';
    } else if (data.state === 'OFF') {
      classes += ' bg-gray-300 border-gray-400 text-gray-700';
    } else if (data.state === 'UNKNOWN') {
      classes += ' bg-yellow-400 border-yellow-500 text-yellow-900';
    }
    
    if (data.locked) {
      classes += ' ring-2 ring-blue-300';
    }
    
    if (data.isTarget) {
      classes += ' relative';
    }
    
    if (selected) {
      classes += ' ring-2 ring-blue-400';
    }
    
    if (data.isActivating) {
      classes += ' node-activating';
    }
    
    return classes;
  };

  return (
    <div className={getNodeClasses()}>
      <Handle
        type="source"
        position={Position.Right}
        id="source"
        style={{ background: '#555' }}
      />
      <Handle
        type="target"
        position={Position.Left}
        id="target"
        style={{ background: '#555' }}
      />
      <div className="text-center">
        <div className="font-semibold">{data.label}</div>
        {data.locked && (
          <div className="text-xs opacity-75">🔒</div>
        )}
        {data.isTarget && (
          <div className="absolute -top-2 -right-2 text-lg">💡</div>
        )}
        {data.requiresMultipleInputs && (
          <div className="absolute -bottom-2 -right-2 text-xs bg-purple-500 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold">
            2
          </div>
        )}
        {data.requiresMultipleInputs && data.inputSourceCount !== undefined && (
          <div className="absolute -top-2 -left-2 text-xs bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold">
            {data.inputSourceCount}
          </div>
        )}
      </div>
    </div>
  );
});

// Export GeneNode component
export { GeneNode };
