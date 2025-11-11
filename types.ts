export enum AgentStatus {
  IDLE = 'idle',
  LISTENING = 'listening',
  PROCESSING = 'processing',
  EXECUTING = 'executing',
  ERROR = 'error',
}

export type AgentAction = {
  type: 'click' | 'type' | 'navigate' | 'scroll' | 'wait';
  reason: string;
  coordinates?: { x: number; y: number };
  text?: string;
  url?: string;
  direction?: 'up' | 'down';
  duration?: number; // in ms
};

export type LogEntry = {
  id: string;
  timestamp: string;
  message: string;
  action?: AgentAction;
  beforeScreenshot?: string;
  afterScreenshot?: string;
  error?: string;
};

export type ConversationTurn = {
  role: 'user' | 'agent';
  content: string;
};

export interface SessionState {
  command: string;
  context: string;
  logs: LogEntry[];
  conversationHistory: ConversationTurn[];
  currentScreenshot?: string;
  isDebugMode: boolean;
  voice: 'Kore' | 'Puck';
}