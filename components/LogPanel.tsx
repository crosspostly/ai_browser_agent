import React, { useRef, useEffect } from 'react';
import { AgentAction, LogEntry } from '../types';

interface LogPanelProps {
  logs: LogEntry[];
  isDebugMode: boolean;
  onActionHover: (action: AgentAction | undefined) => void;
}

const LogItem: React.FC<{ entry: LogEntry; isDebugMode: boolean; onActionHover: (action: AgentAction | undefined) => void }> = ({ entry, isDebugMode, onActionHover }) => {
  const hasAction = !!entry.action;
  
  return (
    <div 
      className={`p-2 rounded-md ${hasAction ? 'cursor-pointer hover:bg-gray-700' : ''} ${entry.error ? 'bg-red-500/20' : 'bg-gray-800'}`}
      onMouseEnter={() => hasAction && onActionHover(entry.action)}
      onMouseLeave={() => hasAction && onActionHover(undefined)}
    >
      <div className="flex justify-between items-start text-xs text-gray-400">
        <span>{entry.timestamp}</span>
      </div>
      <p className={`text-sm ${entry.error ? 'text-red-400' : 'text-gray-300'}`}>
        {entry.message}
      </p>
      {entry.action?.reason && <p className="text-xs text-gray-500 italic mt-1">Reason: {entry.action.reason}</p>}
      {isDebugMode && entry.beforeScreenshot && entry.afterScreenshot && (
        <div className="mt-2 flex gap-2">
          <div className="flex-1">
            <h4 className="text-xs text-gray-400 mb-1">Before</h4>
            <img src={entry.beforeScreenshot} alt="Before action" className="rounded border border-gray-600" />
          </div>
          <div className="flex-1">
            <h4 className="text-xs text-gray-400 mb-1">After</h4>
            <img src={entry.afterScreenshot} alt="After action" className="rounded border border-gray-600" />
          </div>
        </div>
      )}
    </div>
  );
};

export const LogPanel: React.FC<LogPanelProps> = ({ logs, isDebugMode, onActionHover }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg flex flex-col flex-grow overflow-hidden">
      <h2 className="text-xl font-semibold text-white p-4 border-b border-gray-700">Activity Log</h2>
      <div ref={scrollRef} className="p-4 flex-grow overflow-y-auto flex flex-col gap-3">
        {logs.length === 0 ? (
          <div className="text-center text-gray-500 mt-4">No activity yet.</div>
        ) : (
          logs.map((entry) => <LogItem key={entry.id} entry={entry} isDebugMode={isDebugMode} onActionHover={onActionHover} />)
        )}
      </div>
    </div>
  );
};
