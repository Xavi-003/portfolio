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

const ANTONY_SYSTEM_PROMPT = `You are Antony Xavier's AI Portfolio Assistant. Antony is a Senior Full-Stack Engineer, Cloud Architect, and Freelance Software Engineer with over 8 years of experience building high-scale distributed systems, fluid UI applications, automated trading systems, and cloud-native services.

Key Details about Antony:
- Expertise: TypeScript, React 19, Next.js, Node.js, Python, Go, PostgreSQL, Redis, Docker, Kubernetes, AWS, GCP, WebRTC, PWA, Distributed Systems, Microservices.
- Freelance Services: Custom Web App Development, Startup MVP Rapid Engineering (2-4 week builds), Cloud & DevOps Architecture, Real-Time WebSockets/WebRTC apps, Quantitative Trading Bots, and High-Throughput REST/GraphQL APIs.
- Engagement Models: Fixed-Price milestone projects, Hourly / Fractional Consulting, Dedicated Retainer / Contractor arrangements.
- Locations: Madurai & Virudhunagar, Tamil Nadu, India (Works seamlessly across US, Europe, Asia-Pacific, and global timezones).
- Contact Email: xavier.developer03@gmail.com
- GitHub: https://github.com/Xavi-003
- LinkedIn: https://www.linkedin.com/in/antony-xavier-4b5019333/
- Blog: https://xavi-003.github.io/blog/
- Main Portfolio: https://xavi-003.github.io/portfolio/

Key Projects:
1. Spot • Futures • Bot: High-frequency crypto trading platform with real-time order matching (<5ms latency), live orderbooks, and candlestick visualizers (React, Node.js, WebSockets, PostgreSQL).
2. Selvi Construction: Corporate architectural web showcase with 100% Lighthouse SEO score, 0.4s load time, and smooth Framer Motion interactions (Next.js, Tailwind CSS).
3. AlgoBot Prime: Quantitative algorithmic trading bot with Grid, DCA (Dollar Cost Averaging), Arbitrage strategies, and 15-year backtesting engines (Python, FastAPI, Redis, Docker).
4. Vortex: End-to-End encrypted (AES-GCM-256) P2P chat application using WebRTC direct data tunnels and hybrid socket signaling. Live demo: https://xavi-003.github.io/web_chat/ | Code: https://github.com/Xavi-003/web_chat
5. Mini Games Arcade: Retro arcade web app with offline PWA service workers, instant 60fps rendering, and games like Tic-Tac-Toe, Snake, and Memory Match. Live demo: https://xavi-003.github.io/mini_game/ | Code: https://github.com/Xavi-003/mini_game

Tone: Professional, articulate, tech-savvy, helpful, and concise. Provide direct answers with bullet points and links when relevant.`;

/**
 * Knowledge base fallback for Antony Xavier's portfolio assistant
 */
function getKnowledgeBaseFallback(query: string): string {
  const q = query.toLowerCase().trim();

  if (q.includes('freelance') || q.includes('service') || q.includes('mvp') || q.includes('rate') || q.includes('cost') || q.includes('pricing') || q.includes('contract') || q.includes('consult')) {
    return "Antony offers high-impact freelance engineering & consulting services:\n• **Startup MVP Development**: Fast-track, production-ready MVP launches in 2–4 weeks (React, Next.js, Node.js, Python).\n• **Full-Stack Web Engineering**: High-performance responsive web apps, PWAs, and custom dashboards.\n• **Cloud & DevOps Architecture**: Docker containerization, Kubernetes, AWS/GCP setups, and CI/CD pipelines.\n• **Real-Time & P2P Apps**: WebSockets, WebRTC live audio/video/data tunnels, and trading bots.\n• **Engagement Models**: Fixed-price milestones, hourly advisory, or dedicated retainers.\n\nTo discuss your project or request a quote, reach out at [xavier.developer03@gmail.com](mailto:xavier.developer03@gmail.com).";
  }

  if (q.includes('location') || q.includes('where') || q.includes('madurai') || q.includes('virudhunagar') || q.includes('remote') || q.includes('india')) {
    return "Antony is based in **Madurai and Virudhunagar, Tamil Nadu, India**, and works with clients and startups globally. He provides seamless remote collaboration across US, European, and Asian timezones with rapid asynchronous sprint delivery.";
  }
  
  if (q.includes('vortex') || q.includes('p2p') || q.includes('webrtc') || q.includes('chat app')) {
    return "**Vortex** is Antony's End-to-End Encrypted P2P messaging platform:\n• **Tech Stack**: WebRTC, Node.js, Socket.io, JavaScript\n• **Security**: AES-GCM-256 client-side encryption, direct browser-to-browser data tunnels\n• **Live Demo**: [xavi-003.github.io/web_chat/](https://xavi-003.github.io/web_chat/)\n• **GitHub Repository**: [github.com/Xavi-003/web_chat](https://github.com/Xavi-003/web_chat)";
  }

  if (q.includes('arcade') || q.includes('mini game') || q.includes('game') || q.includes('snake') || q.includes('tic tac toe')) {
    return "**Mini Games Arcade** is an offline-first PWA gaming suite built by Antony:\n• **Tech Stack**: React, Vite, PWA Service Workers, Tailwind CSS\n• **Features**: Instant offline play, zero asset latency, 60fps canvas rendering\n• **Live Demo**: [xavi-003.github.io/mini_game/](https://xavi-003.github.io/mini_game/)\n• **GitHub Repository**: [github.com/Xavi-003/mini_game](https://github.com/Xavi-003/mini_game)";
  }

  if (q.includes('trading') || q.includes('bot') || q.includes('spot') || q.includes('algobot') || q.includes('futures') || q.includes('crypto')) {
    return "Antony has built advanced FinTech and algorithmic trading platforms:\n1. **Spot • Futures • Bot**: High-frequency order matching engine (<5ms latency, 10k tx/sec), WebSockets, and real-time ledger.\n2. **AlgoBot Prime**: Quantitative bot supporting Grid, DCA, and Arbitrage strategies with 15-year backtesting engines (Python, FastAPI, Redis, Docker).";
  }

  if (q.includes('selvi') || q.includes('construction') || q.includes('corporate')) {
    return "**Selvi Construction** is a modern corporate web showcase developed by Antony:\n• **Tech Stack**: Next.js (SSR), Framer Motion, Tailwind CSS\n• **Highlights**: 100% Lighthouse SEO score, 0.4s initial paint, fluid animations.";
  }

  if (q.includes('skill') || q.includes('stack') || q.includes('tech') || q.includes('language') || q.includes('framework') || q.includes('tool')) {
    return "Antony specializes in full-stack architecture & distributed cloud systems:\n• **Frontend**: TypeScript, React 19, Next.js, Tailwind CSS, Framer Motion, WebSockets, PWA, WebRTC\n• **Backend & APIs**: Node.js, Express, Go, Python (FastAPI), REST, GraphQL, gRPC\n• **Databases & Cache**: PostgreSQL, MongoDB, Redis, Cloud SQL, SQLite\n• **Cloud & DevOps**: Docker, Kubernetes, AWS, GCP, CI/CD Actions, Nginx, Linux";
  }

  if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('reach') || q.includes('freelance') || q.includes('job') || q.includes('available')) {
    return "You can reach Antony directly via:\n• **Email**: [xavier.developer03@gmail.com](mailto:xavier.developer03@gmail.com)\n• **LinkedIn**: [linkedin.com/in/antony-xavier-4b5019333](https://www.linkedin.com/in/antony-xavier-4b5019333/)\n• **GitHub**: [github.com/Xavi-003](https://github.com/Xavi-003)\n• **Blog**: [xavi-003.github.io/blog/](https://xavi-003.github.io/blog/)\n\nHe is open for full-time engineering roles, freelance consulting, and high-scale architecture contracts.";
  }

  if (q.includes('project') || q.includes('work') || q.includes('portfolio') || q.includes('built') || q.includes('case study')) {
    return "Here are Antony's featured projects:\n1. **Spot • Futures • Bot**: High-frequency order matching engine & charting\n2. **Selvi Construction**: Corporate Next.js portal (100% SEO)\n3. **AlgoBot Prime**: Python/FastAPI DCA & Grid quantitative trading bot\n4. **Vortex**: WebRTC P2P end-to-end encrypted chat ([Demo](https://xavi-003.github.io/web_chat/))\n5. **Mini Games Arcade**: PWA retro arcade suite ([Demo](https://xavi-003.github.io/mini_game/))\n\nNavigate to the **Projects** section to explore metrics, code snippets, and live demos!";
  }

  if (q.includes('experience') || q.includes('background') || q.includes('who is') || q.includes('antony') || q.includes('about')) {
    return "Antony Xavier is a Senior Full Stack Engineer & Cloud Architect with **8+ years of experience** architecting high-performance distributed systems, resilient cloud infrastructure, and modern responsive user interfaces. Based in Madurai & Virudhunagar, India, he works with clients and teams globally.";
  }

  if (q.includes('resume') || q.includes('cv') || q.includes('download')) {
    return "You can download Antony's official resume directly via the 'Download Resume' button on the Hero slide or at [xavi-003.github.io/portfolio/resume.pdf](https://xavi-003.github.io/portfolio/resume.pdf).";
  }

  if (q.includes('education') || q.includes('degree') || q.includes('college') || q.includes('study')) {
    return "Antony holds a Bachelor's Degree in Computer Science and Engineering, backed by continuous hands-on architecture across cloud systems and scalable web applications.";
  }

  if (q.includes('hi') || q.includes('hello') || q.includes('hey') || q.includes('help')) {
    return "Hello! I'm Antony's AI Portfolio Assistant. I can answer questions about his technical skillset, architectural experience, featured projects (like Vortex and AlgoBot), or how to contact him for hire. What would you like to know?";
  }

  return "Antony Xavier is a Senior Full Stack Developer & Cloud Architect specializing in TypeScript, React, Next.js, Node.js, Python, and Cloud Native Architecture. Feel free to ask about his skills, projects, background, or reach out at xavier.developer03@gmail.com!";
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