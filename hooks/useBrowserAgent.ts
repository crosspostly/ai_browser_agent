import { useState, useCallback, useRef } from 'react';
import { AgentStatus, LogEntry, AgentAction, ConversationTurn, SessionState } from '../types';
import { generateAgentActions, speak, generateAndStreamSummary } from '../utils/ai';
import { executeAction, takeScreenshot } from '../utils/browser';

export const useBrowserAgent = () => {
  const [status, setStatus] = useState<AgentStatus>(AgentStatus.IDLE);
  const [command, setCommand] = useState('');
  const [context, setContext] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [currentScreenshot, setCurrentScreenshot] = useState<string | undefined>(undefined);
  const [voice, setVoice] = useState<'Kore' | 'Puck'>('Kore');
  const [isDebugMode, setDebugMode] = useState(false);
  const [highlightedAction, setHighlightedAction] = useState<AgentAction | undefined>(undefined);
  const [conversationHistory, setConversationHistory] = useState<ConversationTurn[]>([]);
  const [agentResponse, setAgentResponse] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const addLog = useCallback((entry: Omit<LogEntry, 'id' | 'timestamp'>) => {
    const newEntry: LogEntry = {
      ...entry,
      id: `${new Date().toISOString()}-${Math.random()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setLogs(prev => [...prev, newEntry]);
  }, []);

  const toggleListening = useCallback(() => {
    if (status === AgentStatus.LISTENING) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      addLog({ message: "Error: Speech recognition is not supported by this browser.", error: "Unsupported API" });
      setStatus(AgentStatus.ERROR);
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'ru-RU';

    recognition.onstart = () => {
      setStatus(AgentStatus.LISTENING);
      addLog({ message: "Listening..." });
      setCommand(''); 
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0])
        .map((result) => result.transcript)
        .join('');
      setCommand(transcript);
    };

    recognition.onerror = (event) => {
      addLog({ message: `Speech recognition error: ${event.error}`, error: event.error });
       if (event.error !== 'no-speech') {
          setStatus(AgentStatus.ERROR);
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        setStatus(AgentStatus.IDLE);
        addLog({ message: "Stopped listening." });
        recognitionRef.current = null;
      }
    };

    recognition.start();
  }, [addLog, status]);

  const submitCommand = useCallback(async () => {
    if (!command.trim()) return;

    setStatus(AgentStatus.PROCESSING);
    setAgentResponse('');
    const userTurn: ConversationTurn = { role: 'user', content: command };
    addLog({ message: `User: "${command}"` });

    const currentExecutionHistory = [...conversationHistory, userTurn];
    setConversationHistory(currentExecutionHistory);
    const originalCommand = command;
    setCommand('');

    try {
      const initialScreenshot = await takeScreenshot();
      setCurrentScreenshot(initialScreenshot);
      addLog({ message: "Analyzing screen and generating plan..." });

      let actions = await generateAgentActions(originalCommand, context, initialScreenshot, currentExecutionHistory);
      
      setStatus(AgentStatus.EXECUTING);
      addLog({ message: `Plan generated with ${actions.length} action(s).` });

      let retries = 3;
      while (actions.length > 0 && retries > 0) {
        const action = actions.shift(); 
        if (!action) break;

        try {
          setHighlightedAction(action);
          const beforeScreenshot = isDebugMode ? await takeScreenshot() : undefined;
          
          await executeAction(action);
          currentExecutionHistory.push({ role: 'agent', content: `Successfully executed: ${JSON.stringify(action)}` });

          const afterScreenshot = isDebugMode ? await takeScreenshot() : undefined;
          addLog({ 
            message: `Executed: ${action.type}${action.reason ? ` (${action.reason})` : ''}`, 
            action, 
            beforeScreenshot, 
            afterScreenshot 
          });

          setCurrentScreenshot(afterScreenshot || await takeScreenshot());
        } catch (e) {
          retries--;
          const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
          addLog({ message: `Action Failed: "${errorMessage}". Re-evaluating plan... (${retries} retries left)`, action, error: errorMessage });
          
          currentExecutionHistory.push({ role: 'agent', content: `Action failed: ${JSON.stringify(action)}. Error: ${errorMessage}. I will re-evaluate.` });
          
          const errorScreenshot = await takeScreenshot();
          setCurrentScreenshot(errorScreenshot);
          
          if (retries > 0) {
            actions = await generateAgentActions(originalCommand, context, errorScreenshot, currentExecutionHistory);
            addLog({ message: `New plan generated with ${actions.length} action(s).` });
          } else {
             throw new Error(`Agent failed to recover after multiple retries. Last error: ${errorMessage}`);
          }
        }
      }
      
      setHighlightedAction(undefined);
      
      addLog({ message: "Agent: Generating summary..." });
      
      const finalScreenshot = await takeScreenshot();
      const stream = generateAndStreamSummary(originalCommand, currentExecutionHistory, finalScreenshot);

      let fullSummary = '';
      for await (const chunk of stream) {
          fullSummary += chunk;
          setAgentResponse(fullSummary);
      }
      
      addLog({ message: `Agent: "${fullSummary}"` });
      speak(fullSummary, voice);
      
      setConversationHistory(prev => [...prev, { role: 'agent', content: fullSummary }]);
      setStatus(AgentStatus.IDLE);

    } catch (error) {
      console.error("Error during command execution:", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      addLog({ message: `Error: ${errorMessage}`, error: errorMessage });
      setAgentResponse(`An error occurred: ${errorMessage}`);
      speak(`An error occurred: ${errorMessage}`, voice);
      setStatus(AgentStatus.ERROR);
    }
  }, [command, context, addLog, voice, isDebugMode, conversationHistory]);

  const saveSession = useCallback(() => {
    try {
      const sessionState: SessionState = {
        command,
        context,
        logs,
        conversationHistory,
        currentScreenshot,
        isDebugMode,
        voice,
      };

      const blob = new Blob([JSON.stringify(sessionState, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `browser-agent-session-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addLog({ message: "Session saved." });
    } catch (error) {
       console.error("Failed to save session:", error);
       const errorMessage = error instanceof Error ? error.message : "Could not save session.";
       addLog({ message: `Error saving session: ${errorMessage}`, error: errorMessage });
    }
  }, [command, context, logs, conversationHistory, currentScreenshot, isDebugMode, voice, addLog]);

  const loadSession = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const result = e.target?.result;
          if (typeof result !== 'string') {
            throw new Error("Failed to read file as text.");
          }
          const loadedState: SessionState = JSON.parse(result);
          
          setCommand(loadedState.command || '');
          setContext(loadedState.context || '');
          setLogs(loadedState.logs || []);
          setConversationHistory(loadedState.conversationHistory || []);
          setCurrentScreenshot(loadedState.currentScreenshot);
          setDebugMode(loadedState.isDebugMode || false);
          setVoice(loadedState.voice || 'Kore');
          
          addLog({ message: "Session loaded successfully." });
          setStatus(AgentStatus.IDLE);
        } catch (error) {
          console.error("Failed to load session:", error);
          const errorMessage = error instanceof Error ? error.message : "Invalid session file format.";
          addLog({ message: `Error loading session: ${errorMessage}`, error: errorMessage });
          setStatus(AgentStatus.ERROR);
        }
      };
       reader.onerror = () => {
           addLog({ message: "Error reading session file.", error: reader.error?.message });
           setStatus(AgentStatus.ERROR);
       }
      reader.readAsText(file);
    };
    input.click();
  }, [addLog]);


  return {
    status,
    command,
    setCommand,
    context,
    setContext,
    logs,
    currentScreenshot,
    submitCommand,
    voice,
    setVoice,
    isDebugMode,
    setDebugMode,
    highlightedAction,
    setHighlightedAction,
    saveSession,
    loadSession,
    toggleListening,
    agentResponse,
  };
};