'use client';

import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { useUIStore } from '@/store/ui.store';
import { X, Send, Sparkles, Loader2, Bot, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const QUICK_PROMPTS = [
  '🔨 Break down a task',
  '📋 Plan my sprint',
  '🐛 Explain a bug',
  '📝 Write documentation',
  '🗺 Create a roadmap',
];

export function AiPanel() {
  const { toggleAiPanel } = useUIStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: "Hi! I'm PulseDesk AI, powered by Claude. I can help you:\n\n• Break down complex tasks\n• Plan your sprints\n• Explain bugs and errors\n• Write documentation\n• Generate project roadmaps\n\nWhat would you like to work on?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  const chatMutation = useMutation({
    mutationFn: (message: string) =>
      apiHelpers.ai.chat({
        message,
        history: messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
      }),
    onMutate: (message) => {
      const userMsg: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: message,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, userMsg]);
      setInput('');
    },
    onSuccess: (res) => {
      const aiResponse = res.data.data.result;
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: aiResponse,
          timestamp: new Date(),
        },
      ]);
    },
    onError: () => {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date(),
        },
      ]);
    },
  });

  const handleSend = () => {
    if (!input.trim() || chatMutation.isPending) return;
    chatMutation.mutate(input.trim());
  };

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed right-0 top-0 bottom-0 w-[360px] z-50 flex flex-col bg-[#0a0a10] border-l border-white/[0.07]"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] flex items-center justify-center text-sm">
            ⚡
          </div>
          <div>
            <p className="text-sm font-semibold text-[#f0f0ff] font-display">PulseDesk AI</p>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] animate-pulse" />
              <span className="text-[10px] text-[#34d399]">Online · Claude-powered</span>
            </div>
          </div>
        </div>
        <button
          onClick={toggleAiPanel}
          className="text-[#606080] hover:text-[#f0f0ff] transition-colors p-1"
        >
          <X size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn('flex gap-2.5', msg.role === 'user' ? 'flex-row-reverse' : '')}
          >
            <div className={cn(
              'w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs',
              msg.role === 'assistant'
                ? 'bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] text-white'
                : 'bg-[#1a1a28] border border-white/[0.1] text-[#a0a0c0]',
            )}>
              {msg.role === 'assistant' ? '⚡' : <User size={12} />}
            </div>
            <div className={cn(
              'max-w-[78%] rounded-xl px-3 py-2.5 text-[13px] leading-relaxed',
              msg.role === 'assistant'
                ? 'bg-[#13131e] border border-white/[0.07] text-[#e0e0f0]'
                : 'bg-[#6c63ff]/20 border border-[#6c63ff]/30 text-[#f0f0ff]',
            )}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}

        {chatMutation.isPending && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] flex items-center justify-center text-xs text-white flex-shrink-0">
              ⚡
            </div>
            <div className="bg-[#13131e] border border-white/[0.07] rounded-xl px-3 py-3">
              <div className="flex gap-1 items-center">
                {[0, 1, 2].map(i => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#606080] animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-3 py-2 border-t border-white/[0.05]">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => { setInput(prompt.replace(/^[^\s]+\s/, '')); }}
              className="flex-shrink-0 text-[11px] px-2.5 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-lg text-[#a0a0c0] hover:bg-white/[0.08] hover:text-[#f0f0ff] transition-all whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="px-3 py-3 border-t border-white/[0.07]">
        <div className="flex gap-2 items-end bg-[#13131e] border border-white/[0.08] rounded-xl p-2 focus-within:border-[#6c63ff]/40 transition-colors">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Ask AI anything..."
            rows={1}
            className="flex-1 bg-transparent text-[13px] text-[#f0f0ff] placeholder:text-[#606080] outline-none resize-none leading-relaxed max-h-32"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || chatMutation.isPending}
            className="w-7 h-7 bg-[#6c63ff] hover:bg-[#5b52e0] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-all flex-shrink-0"
          >
            {chatMutation.isPending
              ? <Loader2 size={13} className="animate-spin text-white" />
              : <Send size={13} className="text-white" />
            }
          </button>
        </div>
        <p className="text-[10px] text-[#606080] text-center mt-2">
          Shift+Enter for new line · Enter to send
        </p>
      </div>
    </motion.div>
  );
}
