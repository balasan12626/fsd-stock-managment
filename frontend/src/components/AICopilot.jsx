import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { analyticsAPI } from '../services/api';

const SUGGESTIONS = [
    'Which product should I reorder first?',
    'Which products are selling fastest?',
    "Give me today's business summary.",
    'Which products are close to expiry?',
    'Show slow-moving products.',
    'What is my total revenue?'
];

export default function AICopilot({ onClose }) {
    const [messages, setMessages] = useState([
        { role: 'assistant', text: "Hi! I'm your AI Business Copilot. Ask me anything about your inventory, orders, or sales." }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const ask = async (question) => {
        if (!question.trim()) return;
        setMessages(m => [...m, { role: 'user', text: question }]);
        setInput('');
        setLoading(true);
        try {
            const res = await analyticsAPI.askCopilot(question);
            const answer = res.data.data?.answer || 'I could not find an answer.';
            setMessages(m => [...m, { role: 'assistant', text: answer }]);
        } catch {
            setMessages(m => [...m, { role: 'assistant', text: 'An error occurred. Please try again.' }]);
        } finally { setLoading(false); }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 w-96 bg-gray-900 border border-glass rounded-2xl shadow-2xl flex flex-col" style={{ maxHeight: '560px' }}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-glass bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-t-2xl">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-500 rounded-xl flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div>
                        <p className="font-semibold text-sm">AI Business Copilot</p>
                        <p className="text-xs text-secondary">Powered by your real data</p>
                    </div>
                </div>
                <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg transition-all"><X className="w-4 h-4" /></button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {m.role === 'assistant' && (
                            <div className="w-7 h-7 bg-blue-500/20 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                                <Bot className="w-4 h-4 text-blue-400" />
                            </div>
                        )}
                        <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm ${m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white/10 text-primary rounded-tl-none'}`}>
                            {m.text}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex items-start gap-2">
                        <div className="w-7 h-7 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                            <Bot className="w-4 h-4 text-blue-400" />
                        </div>
                        <div className="bg-white/10 px-3 py-2 rounded-2xl rounded-tl-none">
                            <div className="flex gap-1">
                                {[0, 0.2, 0.4].map((d, i) => <span key={i} className="w-2 h-2 bg-secondary rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />)}
                            </div>
                        </div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
                <div className="px-4 pb-2">
                    <p className="text-xs text-secondary mb-2">Try asking:</p>
                    <div className="flex flex-wrap gap-1">
                        {SUGGESTIONS.slice(0, 3).map((s, i) => (
                            <button key={i} onClick={() => ask(s)} className="px-2 py-1 bg-white/5 border border-glass rounded-full text-xs hover:bg-white/10 transition-all">{s}</button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-glass">
                <div className="flex items-center gap-2 p-2 bg-white/5 border border-glass rounded-xl">
                    <input value={input} onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && ask(input)}
                        placeholder="Ask about your business..." disabled={loading}
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-secondary" />
                    <button onClick={() => ask(input)} disabled={!input.trim() || loading}
                        className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center hover:bg-blue-700 transition-all disabled:opacity-40">
                        <Send className="w-3.5 h-3.5 text-white" />
                    </button>
                </div>
            </div>
        </div>
    );
}
