import { GoogleGenAI, Type, Modality } from "@google/genai";
import { AgentAction, ConversationTurn } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Audio Decoding Helpers for TTS ---

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// Singleton AudioContext to avoid creating multiple instances
let outputAudioContext: AudioContext | null = null;
const getAudioContext = () => {
    if (!outputAudioContext) {
        outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    return outputAudioContext;
}

// --- Gemini API Functions ---

const actionSchema = {
  type: Type.OBJECT,
  properties: {
    type: { type: Type.STRING, enum: ['click', 'type', 'navigate', 'scroll', 'wait'] },
    reason: { type: Type.STRING },
    coordinates: {
      type: Type.OBJECT,
      properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } },
    },
    text: { type: Type.STRING },
    url: { type: Type.STRING },
    direction: { type: Type.STRING, enum: ['up', 'down'] },
    duration: { type: Type.NUMBER },
  },
  required: ['type', 'reason'],
};

/**
 * Generates a plan of actions for the browser agent based on the user's command and a screenshot.
 */
export const generateAgentActions = async (
    command: string,
    context: string,
    screenshot: string, // data:image/jpeg;base64,...
    history: ConversationTurn[]
): Promise<AgentAction[]> => {
    console.log("Generating actions for:", { command, context, historyLength: history.length });
    
    const base64Data = screenshot.split(',')[1];
    if (!base64Data) {
        throw new Error("Invalid screenshot format. Expected data URL.");
    }

    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64Data,
      },
    };

    const historyText = history.map(turn => `${turn.role}: ${turn.content}`).join('\n');

    const systemInstruction = `You are an expert AI browser agent. Your goal is to achieve the user's objective by analyzing the provided screenshot and conversation history.
Based on the visual evidence from the screenshot and the user's command, generate a sequence of actions to be executed in the browser.
The available actions are: 'click', 'type', 'navigate', 'scroll', 'wait'.
For each action, provide a clear reason for why you are taking it.
The user's command is: "${command}"
Additional context: "${context || 'None'}"
Conversation history:
${historyText}

Return your response as a single JSON object with a key "actions", which is an array of action objects.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: { parts: [imagePart, { text: `User command: ${command}` }] },
            config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        actions: {
                            type: Type.ARRAY,
                            items: actionSchema
                        }
                    },
                    required: ['actions'],
                }
            }
        });

        const jsonResponse = JSON.parse(response.text);
        return jsonResponse.actions || [];
    } catch (error) {
        console.error("Error generating agent actions:", error);
        throw new Error("Failed to generate action plan from AI. Check the console for details.");
    }
};

/**
 * Generates a text summary of the agent's actions and streams it back.
 */
export async function* generateAndStreamSummary(
  originalCommand: string,
  history: ConversationTurn[],
  finalScreenshot: string,
): AsyncGenerator<string, void, undefined> {
  const base64Data = finalScreenshot.split(',')[1];
  const imagePart = { inlineData: { mimeType: 'image/jpeg', data: base64Data } };
  const historyText = history.map(turn => `${turn.role}: ${turn.content}`).join('\n');

  const systemInstruction = `You are an expert AI browser agent. You have just completed a series of actions to fulfill a user's request.
Your task is to provide a concise, friendly summary of what you have accomplished.
Analyze the conversation history and the final screenshot to understand the context and the outcome.
Do not list the actions you took. Instead, describe the result in a conversational way.
The user's original command was: "${originalCommand}"
The conversation history is:
${historyText}`;

  try {
    const response = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: { parts: [imagePart, { text: `Please provide a summary of the task you just completed.` }] },
      config: {
        systemInstruction,
      },
    });

    for await (const chunk of response) {
      yield chunk.text;
    }
  } catch (error) {
    console.error("Error generating summary stream:", error);
    yield "I encountered an issue while generating the summary.";
  }
}


/**
 * Converts text to speech using the Gemini TTS API and plays it.
 */
export const speak = async (text: string, voice: 'Kore' | 'Puck'): Promise<void> => {
    console.log(`[TTS Voice: ${voice}] Requesting speech for: "${text}"`);
    if (!text.trim()) return;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voice },
                    },
                },
            },
        });
        
        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

        if (base64Audio) {
            const audioContext = getAudioContext();
            const audioBytes = decode(base64Audio);
            const audioBuffer = await decodeAudioData(audioBytes, audioContext, 24000, 1);

            const source = audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContext.destination);
            source.start();
        } else {
            throw new Error("No audio data received from API.");
        }
    } catch (error) {
        console.error("TTS Error:", error);
        console.log(`[TTS Fallback] Speaking: "${text}"`);
    }
};