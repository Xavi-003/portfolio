import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Sparkles, Loader2, Zap, Key } from 'lucide-react';
import { Message } from '../types';
import { sendMessageToGemini } from '../services/geminiService';

const AIChat: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'model', text: "System Online. I'm ready to answer questions about Antony's experience, stack, or availability.", timestamp: Date.now() }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [showKeyInput, setShowKeyInput] = useState(false);
    const [apiKey, setApiKey] = useState(() => localStorage.getItem('user_gemini_api_key') || '');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const hasMountedRef = useRef(false);

    const handleSaveKey = (keyVal: string) => {
        const trimmed = keyVal.trim();
        if (trimmed) {
            localStorage.setItem('user_gemini_api_key', trimmed);
            setApiKey(trimmed);
        } else {
            localStorage.removeItem('user_gemini_api_key');
            setApiKey('');
        }
        setShowKeyInput(false);
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (!hasMountedRef.current) {
            hasMountedRef.current = true;
            return;
        }
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = { role: 'user', text: input, timestamp: Date.now() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        const aiResponseText = await sendMessageToGemini(messages, userMsg.text);

        const aiMsg: Message = { role: 'model', text: aiResponseText, timestamp: Date.now() };
        setMessages(prev => [...prev, aiMsg]);
        setIsTyping(false);
    };

    return (
        <section className="min-h-dvh lg:h-dvh w-full flex items-center justify-center px-3 sm:px-4 pt-20 pb-28 lg:py-0 relative z-10">
            <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="w-full max-w-3xl glass-panel rounded-3xl overflow-hidden flex flex-col h-[min(calc(100dvh-12.5rem),620px)] shadow-[0_0_60px_-20px_rgba(124,58,237,0.4)]"
            >
                {/* Header */}
                <div className="p-4 sm:p-6 border-b border-white/10 bg-[#0a0015]/92 flex items-center justify-between gap-2 md:backdrop-blur-md">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/30 relative overflow-hidden">
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 opacity-20"
                                style={{
                                    backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.2) 0px, rgba(255,255,255,0.2) 2px, transparent 2px, transparent 6px)',
                                }}
                            />
                            <Bot size={22} className="text-white relative z-10" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                            <h2 className="font-bold text-lg sm:text-xl tracking-tight text-white truncate">AI Assistant</h2>
                            <div className="flex items-center gap-2 text-xs text-neon-fuchsia font-mono uppercase tracking-wider">
                                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-green-400 motion-safe:animate-pulse shadow-[0_0_8px_#22c55e] shrink-0" />
                                <span className="truncate">Gemini 2.5 Connected</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => setShowKeyInput(!showKeyInput)}
                            aria-label="Set Gemini API Key"
                            aria-expanded={showKeyInput}
                            className={`min-w-11 min-h-11 flex items-center justify-center rounded-full border transition-colors duration-200 cursor-pointer ${apiKey ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-white/5 border-white/15 text-gray-300 hover:text-white'}`}
                        >
                            <Key size={16} aria-hidden="true" />
                        </button>
                        <div className="hidden sm:flex w-10 h-10 items-center justify-center rounded-full bg-white/5 border border-white/10" aria-hidden="true">
                            <Zap className="text-yellow-400 w-4 h-4 fill-yellow-400" />
                        </div>
                    </div>
                </div>

                {/* API Key Panel */}
                <AnimatePresence>
                    {showKeyInput && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-[#0e041c] border-b border-white/10 p-4 overflow-hidden flex flex-col gap-2 shrink-0 text-left"
                        >
                            <label htmlFor="gemini-api-key" className="text-xs text-gray-300 font-mono">
                                Provide an optional Gemini API Key (saved locally in your browser) to run Antony's chatbot under your own API quota:
                            </label>
                            <div className="flex gap-2">
                                <input
                                    id="gemini-api-key"
                                    type="password"
                                    aria-label="Gemini API Key"
                                    placeholder="Enter Gemini API Key..."
                                    value={apiKey}
                                    onChange={(e) => setApiKey(e.target.value)}
                                    className="flex-1 min-w-0 min-h-11 bg-white/5 border border-white/20 rounded-lg px-3 py-1.5 text-xs focus:border-neon-violet text-white placeholder-gray-400"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleSaveKey(apiKey)}
                                    className="min-h-11 bg-white text-black text-xs font-bold px-4 py-1.5 rounded-lg hover:bg-neon-violet hover:text-white transition-colors cursor-pointer shrink-0"
                                >
                                    Save
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Chat Area */}
                <div
                    role="log"
                    aria-live="polite"
                    aria-label="Chat messages"
                    className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 bg-black/25 custom-scrollbar"
                >
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={msg.timestamp + idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex gap-2.5 sm:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                        >
                            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 border ${msg.role === 'user'
                                ? 'bg-white text-black border-white'
                                : 'bg-violet-900/60 text-neon-fuchsia border-neon-violet/40'
                                }`} aria-hidden="true">
                                {msg.role === 'user' ? <User size={16} /> : <Sparkles size={16} />}
                            </div>
                            <div className={`min-w-0 break-words [overflow-wrap:anywhere] p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl max-w-[85%] sm:max-w-[80%] text-sm leading-relaxed shadow-lg ${msg.role === 'user'
                                ? 'bg-white text-black rounded-tr-none'
                                : 'bg-[#1e1b2e] border border-white/15 rounded-tl-none text-gray-100'
                                }`}>
                                {msg.text}
                            </div>
                        </motion.div>
                    ))}

                    {isTyping && (
                        <div className="flex gap-2.5 sm:gap-4" role="status" aria-label="AI Assistant is typing">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-violet-900/60 text-neon-fuchsia border border-neon-violet/40 flex items-center justify-center shrink-0" aria-hidden="true">
                                <Sparkles size={16} />
                            </div>
                            <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-[#1e1b2e] border border-white/15 rounded-tl-none flex items-center min-w-[60px] sm:min-w-[80px]">
                                <div className="flex gap-1.5" aria-hidden="true">
                                    <span className="w-2 h-2 bg-neon-violet rounded-full motion-safe:animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-2 h-2 bg-neon-fuchsia rounded-full motion-safe:animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-2 h-2 bg-neon-purple rounded-full motion-safe:animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-3 sm:p-6 bg-[#0a0015]/95 border-t border-white/10 md:backdrop-blur-lg">
                    <div className="flex gap-2 sm:gap-3">
                        <input
                            type="text"
                            aria-label="Message input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Type your message here..."
                            className="flex-1 min-w-0 min-h-11 bg-white/5 border border-white/20 rounded-xl sm:rounded-2xl px-4 py-3 sm:px-6 sm:py-4 text-sm focus:border-neon-violet focus:bg-white/10 transition-colors placeholder-gray-400 text-white"
                        />
                        <button
                            type="button"
                            onClick={handleSend}
                            aria-label="Send message"
                            disabled={!input.trim() || isTyping}
                            className="min-w-11 min-h-11 flex items-center justify-center bg-gradient-to-r from-neon-violet to-neon-fuchsia hover:from-violet-600 hover:to-fuchsia-600 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-colors shadow-[0_0_20px_-5px_rgba(124,58,237,0.5)] cursor-pointer shrink-0"
                        >
                            {isTyping ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Send size={20} aria-hidden="true" />}
                        </button>
                    </div>
                </div>
            </motion.div>
        </section>
    );
};

export default AIChat;