import React from 'react';
import { AgentStatus } from '../types';
import { PlayIcon, SaveIcon, UploadIcon, DebugIcon, MaleIcon, FemaleIcon, LoadingIcon, MicrophoneIcon, StopCircleIcon } from './icons';

interface ControlPanelProps {
  status: AgentStatus;
  command: string;
  setCommand: (cmd: string) => void;
  context: string;
  setContext: (ctx: string) => void;
  onSubmit: () => void;
  voice: 'Kore' | 'Puck';
  setVoice: (v: 'Kore' | 'Puck') => void;
  isDebugMode: boolean;
  setDebugMode: (debug: boolean) => void;
  onSaveSession: () => void;
  onLoadSession: () => void;
  toggleListening: () => void;
}

const StatusIndicator: React.FC<{ status: AgentStatus }> = ({ status }) => {
  const statusConfig = {
    [AgentStatus.IDLE]: { text: 'Idle', color: 'bg-gray-500' },
    [AgentStatus.LISTENING]: { text: 'Listening...', color: 'bg-blue-500 animate-pulse' },
    [AgentStatus.PROCESSING]: { text: 'Processing...', color: 'bg-yellow-500 animate-pulse' },
    [AgentStatus.EXECUTING]: { text: 'Executing...', color: 'bg-green-500 animate-pulse' },
    [AgentStatus.ERROR]: { text: 'Error', color: 'bg-red-500' },
  };
  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={`w-3 h-3 rounded-full ${config.color}`}></span>
      <span className="capitalize">{config.text}</span>
    </div>
  );
};


export const ControlPanel: React.FC<ControlPanelProps> = ({
  status, command, setCommand, context, setContext, onSubmit, voice, setVoice,
  isDebugMode, setDebugMode, onSaveSession, onLoadSession, toggleListening
}) => {
  const isProcessing = status === AgentStatus.PROCESSING || status === AgentStatus.EXECUTING;

  const handleCommandKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isProcessing) {
        onSubmit();
      }
    }
  };

  const examplePrompts = [
      { label: 'Log In', command: 'Log in with username "admin" and password "password123".' },
      { label: 'Search', command: 'After logging in, search for "AI agents".' },
  ]

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 shadow-lg flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">Controls</h2>
        <StatusIndicator status={status} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="command" className="text-sm font-medium">Command</label>
        <div className="relative">
          <textarea
            id="command"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyDown={handleCommandKeyDown}
            placeholder="Type or use the microphone to give a command..."
            className="bg-gray-900 border border-gray-700 rounded-md p-2 h-24 w-full resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none pr-12"
            disabled={isProcessing}
          />
           <button
            onClick={toggleListening}
            className={`absolute right-2 top-2 p-1.5 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              status === AgentStatus.LISTENING
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            }`}
            aria-label={status === AgentStatus.LISTENING ? 'Stop listening' : 'Start listening'}
            title={status === AgentStatus.LISTENING ? 'Stop listening' : 'Start listening'}
            disabled={isProcessing}
          >
            {status === AgentStatus.LISTENING ? <StopCircleIcon className="w-5 h-5" /> : <MicrophoneIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

       <div className="flex flex-col gap-2">
        <label htmlFor="context" className="text-sm font-medium">Context (Optional)</label>
        <textarea
          id="context"
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="e.g., 'look for items under $50'"
          className="bg-gray-900 border border-gray-700 rounded-md p-2 h-16 resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
          disabled={isProcessing}
        />
      </div>
      
      <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-400">Try an example:</label>
          <div className="flex flex-wrap gap-2">
              {examplePrompts.map(p => (
                <button
                  key={p.label}
                  onClick={() => setCommand(p.command)}
                  disabled={isProcessing}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-sm rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {p.label}
                </button>
              ))}
          </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2">
           <button
            onClick={onSubmit}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-md transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed font-semibold"
            disabled={isProcessing || !command}
            aria-label="Submit Command"
          >
            {isProcessing ? <LoadingIcon className="w-5 h-5 animate-spin"/> : <PlayIcon className="w-5 h-5" />}
            <span>{isProcessing ? 'Working...' : 'Submit'}</span>
          </button>
        </div>
         <div className="flex items-center gap-4">
            <button
                onClick={onSaveSession}
                className="flex items-center justify-center gap-2 p-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors text-sm"
                aria-label="Save session"
                title="Save Session"
            >
                <SaveIcon className="w-5 h-5" />
            </button>
            <button
                onClick={onLoadSession}
                className="flex items-center justify-center gap-2 p-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors text-sm"
                aria-label="Load session"
                title="Load Session"
            >
                <UploadIcon className="w-5 h-5" />
            </button>
        </div>
      </div>
      
      <div className="border-t border-gray-700 mt-2 pt-4 flex flex-col gap-4">
        <h3 className="text-lg font-semibold text-white">Settings</h3>
        <div className="flex flex-wrap items-center justify-between gap-4">
           <div className="flex items-center gap-2">
             <span className="text-sm font-medium">Voice:</span>
             <button onClick={() => setVoice('Kore')} className={`p-2 rounded-md ${voice === 'Kore' ? 'bg-blue-500' : 'bg-gray-700 hover:bg-gray-600'}`} aria-label="Select male voice" title="Male (Kore)">
                <MaleIcon className="w-5 h-5" />
             </button>
             <button onClick={() => setVoice('Puck')} className={`p-2 rounded-md ${voice === 'Puck' ? 'bg-blue-500' : 'bg-gray-700 hover:bg-gray-600'}`} aria-label="Select female voice" title="Female (Puck)">
                <FemaleIcon className="w-5 h-5" />
             </button>
           </div>
           <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
             <div className="relative">
                <input type="checkbox" className="sr-only" checked={isDebugMode} onChange={(e) => setDebugMode(e.target.checked)} />
                <div className="block bg-gray-600 w-10 h-6 rounded-full"></div>
                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isDebugMode ? 'transform translate-x-4' : ''}`}></div>
             </div>
             <span>Debug Mode</span>
           </label>
        </div>
      </div>
    </div>
  );
};