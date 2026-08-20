/**
 * Gemini API Service
 * Note: For a static portfolio on GitHub Pages, we call the API directly from the client.
 */

import type { Message, ApiError } from '@/types';
import { ERROR_MESSAGES, API } from '@/utils/constants';

interface SendMessageOptions {
  temperature?: number;
  maxTokens?: number;
  onError?: (error: ApiError) => void;
}

/**
 * Convert application messages to Gemini format
 */
function convertToGeminiMessages(messages: Message[]): Array<{
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}> {
  return messages.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }],
  }));
}

/**
 * Send message to Gemini API directly
 */
export async function sendMessageToGemini(
  messages: Message[],
  userMessage: string,
  options: SendMessageOptions = {}
): Promise<string> {
  const { temperature = 0.7, maxTokens = 1024, onError } = options;

  if (!API.GEMINI_API_KEY) {
    const error = {
      message: "API Key not configured. Please set VITE_GEMINI_API_KEY in your .env file.",
      code: 'NO_API_KEY',
      status: 401,
      timestamp: Date.now(),
    };
    onError?.(error);
    throw error;
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: convertToGeminiMessages([...messages, {
          id: 'temp',
          role: 'user',
          text: userMessage,
          timestamp: Date.now(),
        } as Message]),
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  } catch (error) {
    const apiError = {
      message: ERROR_MESSAGES.API_ERROR,
      code: 'API_ERROR',
      status: 500,
      timestamp: Date.now(),
    };
    console.error('Gemini API error:', error);
    onError?.(apiError);
    throw apiError;
  }
}

/**
 * Stream response from Gemini directly
 */
export async function* streamGeminiResponse(
  messages: Message[],
  userMessage: string,
  options: SendMessageOptions = {}
): AsyncGenerator<string, void, unknown> {
  const { temperature = 0.7, maxTokens = 1024 } = options;

  if (!API.GEMINI_API_KEY) {
    throw new Error("API Key not configured. Please set VITE_GEMINI_API_KEY in your .env file.");
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${API.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: convertToGeminiMessages([...messages, {
          id: 'temp',
          role: 'user',
          text: userMessage,
          timestamp: Date.now(),
        } as Message]),
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');

      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i].trim();
        if (line.startsWith('data: ')) {
          try {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') continue;
            const data = JSON.parse(dataStr);
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              yield text;
            }
          } catch (e) {
            // Parse error, continue
          }
        }
      }

      buffer = lines[lines.length - 1];
    }
  } catch (error) {
    console.error('Stream error:', error);
    throw error;
  }
}

export default { sendMessageToGemini, streamGeminiResponse };