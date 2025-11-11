import React from 'react';
import { AgentAction } from '../types';

interface BrowserViewProps {
  screenshot: string | undefined;
  highlightedAction: AgentAction | undefined;
}

export const BrowserView: React.FC<BrowserViewProps> = ({ screenshot, highlightedAction }) => {
  return (
    <div className="relative bg-gray-800 border border-gray-700 rounded-lg shadow-lg overflow-hidden flex-grow min-h-[300px] lg:min-h-0">
      {screenshot ? (
        <img src={screenshot} alt="Browser content" className="w-full h-full object-contain" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-500">
          <p className="text-lg">Agent is idle. Submit a command to start.</p>
        </div>
      )}
      {highlightedAction?.coordinates && (
        <div
          className="absolute border-2 border-red-500 rounded-sm animate-pulse-fast bg-red-500/30"
          style={{
            left: `${highlightedAction.coordinates.x}px`,
            top: `${highlightedAction.coordinates.y}px`,
            width: '24px',
            height: '24px',
            transform: 'translate(-50%, -50%)',
          }}
          title={highlightedAction.reason || highlightedAction.type}
        />
      )}
    </div>
  );
};
