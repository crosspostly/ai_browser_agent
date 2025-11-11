import React from 'react';
import { SparklesIcon } from './icons';

interface AgentResponsePanelProps {
  response: string;
}

export const AgentResponsePanel: React.FC<AgentResponsePanelProps> = ({ response }) => {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg flex flex-col">
      <h2 className="text-lg font-semibold text-white p-3 border-b border-gray-700 flex items-center gap-2">
        <SparklesIcon className="w-5 h-5 text-yellow-400" />
        <span>Agent Response</span>
      </h2>
      <div className="p-4 text-sm text-gray-300 min-h-[80px]">
        {response}
        {response && <span className="inline-block w-2 h-4 bg-white animate-pulse-fast ml-1" />}
      </div>
    </div>
  );
};