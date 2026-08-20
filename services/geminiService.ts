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

function getApiKey(): string | undefined {
  if (typeof window !== 'undefined') {
    const userKey = localStorage.getItem('user_gemini_api_key');
    if (userKey && userKey.trim()) return userKey.trim();
  }
  return API.GEMINI_API_KEY || (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || undefined;
}

const ANTONY_SYSTEM_PROMPT = `You are Antony Xavier's AI Portfolio Assistant. Antony is a Senior Full-Stack Engineer and Cloud Architect with over 8 years of experience building high-scale distributed systems, fluid UI applications, and cloud-native services.

Key Details about Antony:
- Expertise: TypeScript, React, Next.js, Node.js, Python, Go, PostgreSQL, Redis, Docker, Kubernetes, AWS, GCP, Architecture & System Design.
- Contact Email: xavier.developer03@gmail.com
- GitHub: https://github.com/Xavi-003
- LinkedIn: https://www.linkedin.com/in/antony-xavier-4b5019333/
- Blog: https://xavi-003.github.io/blog/
- Tone: Professional, helpful, enthusiastic, tech-savvy, and concise.

Provide direct, friendly, and well-structured answers to visitor questions about his background, projects, skillsets, and hiring availability.`;

/**
 * Knowledge base fallback for Antony Xavier's portfolio assistant
 */
function getKnowledgeBaseFallback(query: string): string {
  const q = query.toLowerCase().trim();
  
  if (q.includes('skill') || q.includes('stack') || q.includes('tech') || q.includes('language') || q.includes('framework') || q.includes('tool')) {
    return "Antony specializes in full-stack engineering and cloud systems:\n• Frontend: TypeScript, React 19, Next.js, Tailwind CSS, Framer Motion, WebSockets\n• Backend & APIs: Node.js, Express, Go, Python, REST, GraphQL, gRPC\n• Data & Caching: PostgreSQL, MongoDB, Redis, Cloud SQL\n• DevOps & Cloud: Docker, Kubernetes, AWS, GCP, CI/CD pipelines, Terraform";
  }
  if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('reach') || q.includes('freelance') || q.includes('job') || q.includes('available')) {
    return "You can reach Antony directly via email at xavier.developer03@gmail.com, or on LinkedIn at linkedin.com/in/antony-xavier-4b5019333 and GitHub at github.com/Xavi-003. He is open to interesting software engineering and consulting opportunities.";
  }
  if (q.includes('project') || q.includes('work') || q.includes('portfolio') || q.includes('built') || q.includes('app')) {
    return "Antony has built distributed cloud telemetry systems, high-concurrency real-time apps, enterprise dashboards, and modern web platforms. You can check out the interactive 'Projects' section in this portfolio to explore live demos, technical architecture breakdowns, and GitHub repositories.";
  }
  if (q.includes('experience') || q.includes('background') || q.includes('who is') || q.includes('antony') || q.includes('about')) {
    return "Antony Xavier is a Senior Full Stack Engineer & System Architect with 8+ years of experience crafting high-performance distributed systems, resilient cloud infrastructure, and modern interactive user interfaces.";
  }
  if (q.includes('resume') || q.includes('cv') || q.includes('download')) {
    return "You can download Antony's official resume directly by clicking the 'Download Resume' button on the Home slide, or navigate to /resume.pdf.";
  }
  if (q.includes('education') || q.includes('degree') || q.includes('college') || q.includes('study')) {
    return "Antony holds a Bachelor's Degree in Computer Science and Engineering, complemented by ongoing hands-on engineering across cloud platforms and distributed systems.";
  }
  if (q.includes('hi') || q.includes('hello') || q.includes('hey') || q.includes('help')) {
    return "Hello! I'm Antony's AI Portfolio Assistant. I can help answer any questions about his technical skills, background, featured projects, or how to get in touch with him. What would you like to know?";
  }

  return "Antony Xavier is a Senior Full Stack Developer specializing in React, Node.js, TypeScript, and Cloud Architecture. Feel free to ask about his technical skills, project portfolio, experience, or how to contact him at xavier.developer03@gmail.com!";
}

/**
 * Send message to Gemini API directly
 */
export async function sendMessageToGemini(
  messages: Message[],
  userMessage: string,
  options: SendMessageOptions = {}
): Promise<string> {
  const { temperature = 0.7, maxTokens = 1024 } = options;
  const apiKey = getApiKey();

  if (!apiKey) {
    // Provide a smart knowledge-base response if API key is not configured yet
    return getKnowledgeBaseFallback(userMessage);
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: ANTONY_SYSTEM_PROMPT }]
        },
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
    return data.candidates?.[0]?.content?.parts?.[0]?.text || getKnowledgeBaseFallback(userMessage);
  } catch (error) {
    console.warn('Gemini API error, using portfolio knowledge engine.');
    return getKnowledgeBaseFallback(userMessage);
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
  const apiKey = getApiKey();

  if (!apiKey) {
    yield getKnowledgeBaseFallback(userMessage);
    return;
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${apiKey}`, {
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