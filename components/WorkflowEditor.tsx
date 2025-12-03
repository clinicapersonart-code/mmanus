import React, { useMemo, useCallback } from 'react';
import { ReactFlow, Background, Controls, NodeTypes, useNodesState, useEdgesState, ConnectionMode } from '@xyflow/react';
import CustomNode from './CustomNode';
import { INITIAL_NODES, INITIAL_EDGES } from '../constants';
import { AppNode } from '../types';

interface WorkflowEditorProps {
  activeNodeId?: string | null;
}

const WorkflowEditor: React.FC<WorkflowEditorProps> = ({ activeNodeId }) => {
  const nodeTypes = useMemo<NodeTypes>(() => ({ custom: CustomNode }), []);
  
  // Initialize state with props from constants
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES);

  // Effect to update node status based on parent prop
  React.useEffect(() => {
    setNodes((nds) => 
      nds.map((node) => {
        if (node.id === activeNodeId) {
          return { ...node, data: { ...node.data, status: 'running' } };
        }
        // Reset others to idle if they were running, or keep completed
        return { 
            ...node, 
            data: { 
                ...node.data, 
                status: node.data.status === 'running' ? 'completed' : node.data.status 
            } 
        };
      })
    );
  }, [activeNodeId, setNodes]);

  return (
    <div className="w-full h-full bg-[#0f1115]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        className="bg-[#0f1115]"
        minZoom={0.1}
        maxZoom={2}
      >
        <Background color="#222" gap={24} size={1} />
        <Controls className="!bg-gray-800 !border-gray-700 !text-white [&>button]:!border-gray-600 [&>button:hover]:!bg-gray-700" />
      </ReactFlow>
    </div>
  );
};

export default WorkflowEditor;
