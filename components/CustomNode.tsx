import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { NodeData } from '../types';
import { Bot, Search, FileText, Globe, Mail, Cpu, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

const NodeIcon = ({ name, className }: { name: string; className?: string }) => {
  const lower = name.toLowerCase();
  if (lower.includes('chat')) return <Bot className={className} />;
  if (lower.includes('pesquisa') || lower.includes('research')) return <Search className={className} />;
  if (lower.includes('post') || lower.includes('wordpress')) return <Globe className={className} />;
  if (lower.includes('email')) return <Mail className={className} />;
  if (lower.includes('conteúdo') || lower.includes('content') || lower.includes('modelo') || lower.includes('model')) return <Cpu className={className} />;
  return <FileText className={className} />;
};

const CustomNode = ({ data, selected }: NodeProps<NodeData>) => {
  const isActive = data.status === 'running';
  const isCompleted = data.status === 'completed';

  // Determine colors based on node name/type
  let borderColor = 'border-gray-700';
  let headerColor = 'bg-gray-800';
  let glowColor = '';

  const name = data.nodeName.toLowerCase();
  if (name.includes('chat')) {
    borderColor = 'border-blue-500';
    headerColor = 'bg-blue-900/30';
    if (isActive || selected) glowColor = 'shadow-[0_0_20px_rgba(59,130,246,0.5)]';
  } else if (name.includes('pesquisa') || name.includes('research')) {
    borderColor = 'border-amber-500';
    headerColor = 'bg-amber-900/30';
    if (isActive || selected) glowColor = 'shadow-[0_0_20px_rgba(245,158,11,0.5)]';
  } else if (name.includes('conteúdo') || name.includes('content') || name.includes('ai') || name.includes('ia')) {
    borderColor = 'border-purple-500';
    headerColor = 'bg-purple-900/30';
    if (isActive || selected) glowColor = 'shadow-[0_0_20px_rgba(168,85,247,0.5)]';
  } else if (name.includes('email')) {
    borderColor = 'border-emerald-500';
    headerColor = 'bg-emerald-900/30';
    if (isActive || selected) glowColor = 'shadow-[0_0_20px_rgba(16,185,129,0.5)]';
  } else {
    borderColor = 'border-pink-500';
    headerColor = 'bg-pink-900/30';
    if (isActive || selected) glowColor = 'shadow-[0_0_20px_rgba(236,72,153,0.5)]';
  }

  return (
    <div className={clsx(
      "w-[300px] rounded-xl border-2 bg-gray-900 text-white transition-all duration-300",
      borderColor,
      glowColor,
      selected ? "scale-105 z-10" : "scale-100"
    )}>
      {/* Input Handle */}
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !bg-white !border-gray-900" />

      {/* Header */}
      <div className={clsx("p-3 border-b border-gray-700 flex items-center justify-between rounded-t-xl", headerColor)}>
        <div className="flex items-center gap-2">
          <NodeIcon name={data.nodeName} className="w-5 h-5 text-gray-200" />
          <span className="font-semibold text-sm font-sans">{data.nodeName}</span>
        </div>
        {isActive && <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />}
        {data.model && (
            <span className="text-[10px] uppercase tracking-wider bg-black/40 px-2 py-0.5 rounded text-gray-400">
                {data.model.split('/').pop()}
            </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {data.actions && (
          <div className="space-y-2">
            <p className="text-xs text-gray-400 uppercase tracking-wider">Ações</p>
            {data.actions.map((action, i) => (
              <div key={i} className="flex items-center gap-2 text-xs bg-black/20 p-2 rounded border border-gray-800">
                 <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                 <span>{action.name}</span>
              </div>
            ))}
          </div>
        )}

        {data.content && (
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Instrução</p>
            <div className="text-xs text-gray-300 font-mono bg-black/20 p-2 rounded border border-gray-800 truncate">
              {data.content}
            </div>
          </div>
        )}

        {data.fieldMappings && (
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Mapeamentos</p>
            <div className="space-y-1">
                {Object.entries(data.fieldMappings as object).map(([k, v], i) => (
                    <div key={i} className="flex justify-between text-[10px] text-gray-300">
                        <span className="opacity-60">{k}:</span>
                        <span className="font-mono text-emerald-400 truncate max-w-[120px]">{String(v)}</span>
                    </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Output Handle */}
      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-white !border-gray-900" />
    </div>
  );
};

export default memo(CustomNode);