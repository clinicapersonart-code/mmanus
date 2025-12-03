import { Node, Edge } from '@xyflow/react';

export interface WorkflowAction {
  id: string;
  name: string;
  description: string;
  fields: { name: string; type: string; required: boolean }[];
}

export interface NodeData extends Record<string, unknown> {
  nodeName: string;
  actions?: WorkflowAction[];
  model?: string;
  content?: string;
  to?: string;
  subject?: string;
  settings?: Record<string, unknown>;
  fieldMappings?: Record<string, unknown>;
  // UI State
  isActive?: boolean;
  status?: 'idle' | 'running' | 'completed' | 'error';
}

export type AppNode = Node<NodeData>;
export type AppEdge = Edge;

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}