import React from 'react';
import { BrowserView } from './components/BrowserView';
import { ControlPanel } from './components/ControlPanel';
import { LogPanel } from './components/LogPanel';
import { useBrowserAgent } from './hooks/useBrowserAgent';
import { GithubIcon } from './components/icons';
import { AgentResponsePanel } from './components/AgentResponsePanel';

const App: React.FC = () => {
  const agent = useBrowserAgent();

  return (
    <div className="min-h-screen bg-gray-900 text-gray-300 font-sans flex flex-col">
      <header className="flex justify-between items-center p-4 border-b border-gray-700 bg-gray-800 shadow-md">
        <h1 className="text-2xl font-bold text-white tracking-wider">AI Browser Agent</h1>
        <a href="https://github.com/google/prompt-gallery" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
          <GithubIcon className="w-6 h-6" />
        </a>
      </header>
      <main className="flex-grow flex flex-col lg:flex-row p-4 gap-4 overflow-hidden">
        <div className="lg:w-2/3 flex flex-col gap-4">
          <BrowserView
            screenshot={agent.currentScreenshot}
            highlightedAction={agent.highlightedAction}
          />
        </div>
        <div className="lg:w-1/3 flex flex-col gap-4 overflow-hidden">
          <ControlPanel
            status={agent.status}
            command={agent.command}
            setCommand={agent.setCommand}
            context={agent.context}
            setContext={agent.setContext}
            onSubmit={agent.submitCommand}
            voice={agent.voice}
            setVoice={agent.setVoice}
            isDebugMode={agent.isDebugMode}
            setDebugMode={agent.setDebugMode}
            onSaveSession={agent.saveSession}
            onLoadSession={agent.loadSession}
            toggleListening={agent.toggleListening}
          />
          <AgentResponsePanel response={agent.agentResponse} />
          <LogPanel
            logs={agent.logs}
            isDebugMode={agent.isDebugMode}
            onActionHover={agent.setHighlightedAction}
          />
        </div>
      </main>
    </div>
  );
};

export default App;