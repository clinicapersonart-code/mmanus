import React, { useState } from 'react';
import WorkflowEditor from './components/WorkflowEditor';
import ChatInterface from './components/ChatInterface';

const App = () => {
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

  return (
    <div className="flex w-screen h-screen overflow-hidden bg-[#0f1115] text-white font-sans">
      {/* Sidebar / Chat Panel */}
      <div className="w-[400px] flex-shrink-0 z-10 relative">
        <ChatInterface onNodeActivation={setActiveNodeId} />
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 relative">
        <div className="absolute top-4 left-4 z-10 pointer-events-none">
            <h1 className="text-2xl font-bold text-gray-500/20 uppercase tracking-[0.2em] font-mono select-none">
                Visualizador de Fluxo
            </h1>
        </div>
        <WorkflowEditor activeNodeId={activeNodeId} />
      </div>
    </div>
  );
};

export default App;