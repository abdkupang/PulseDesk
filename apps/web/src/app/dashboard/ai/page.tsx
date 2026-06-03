'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { Sparkles, Loader2, Copy, Check, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const AI_TOOLS = [
  {
    id: 'breakdown',
    icon: '🔨',
    label: 'Task Breakdown',
    description: 'Break a complex task into actionable subtasks with estimates',
    color: 'from-[#6c63ff]/20 to-[#6c63ff]/5',
    borderColor: 'border-[#6c63ff]/20',
    fields: [
      { key: 'title', label: 'Task Title', placeholder: 'e.g. Build user authentication system', type: 'input' },
      { key: 'description', label: 'Description (optional)', placeholder: 'Additional context...', type: 'textarea' },
    ],
  },
  {
    id: 'bug',
    icon: '🐛',
    label: 'Bug Explainer',
    description: 'Paste an error message and get a clear human-readable explanation + fix',
    color: 'from-[#f87171]/20 to-[#f87171]/5',
    borderColor: 'border-[#f87171]/20',
    fields: [
      { key: 'error', label: 'Error Message', placeholder: 'Paste your error here...', type: 'textarea' },
      { key: 'language', label: 'Language/Framework', placeholder: 'e.g. TypeScript, React, NestJS', type: 'input' },
      { key: 'code', label: 'Code Context (optional)', placeholder: 'Paste relevant code...', type: 'textarea' },
    ],
  },
  {
    id: 'roadmap',
    icon: '🗺',
    label: 'Roadmap Generator',
    description: 'Describe your project and get a phased roadmap with milestones',
    color: 'from-[#34d399]/20 to-[#34d399]/5',
    borderColor: 'border-[#34d399]/20',
    fields: [
      { key: 'projectName', label: 'Project Name', placeholder: 'e.g. SaaS Analytics Platform', type: 'input' },
      { key: 'description', label: 'Project Description', placeholder: 'What are you building and for whom?', type: 'textarea' },
      { key: 'timeframe', label: 'Timeframe', placeholder: 'e.g. 6 months, Q1-Q2 2025', type: 'input' },
    ],
  },
  {
    id: 'docs',
    icon: '📝',
    label: 'Code Documenter',
    description: 'Auto-generate JSDoc, README, or API documentation from your code',
    color: 'from-[#38bdf8]/20 to-[#38bdf8]/5',
    borderColor: 'border-[#38bdf8]/20',
    fields: [
      { key: 'code', label: 'Code', placeholder: 'Paste your code here...', type: 'textarea' },
      { key: 'language', label: 'Language', placeholder: 'e.g. TypeScript', type: 'input' },
      { key: 'type', label: 'Doc Type', placeholder: 'e.g. JSDoc, README, API reference', type: 'input' },
    ],
  },
  {
    id: 'meeting',
    icon: '📋',
    label: 'Meeting Summarizer',
    description: 'Paste a meeting transcript and get action items, decisions, and next steps',
    color: 'from-[#fbbf24]/20 to-[#fbbf24]/5',
    borderColor: 'border-[#fbbf24]/20',
    fields: [
      { key: 'transcript', label: 'Meeting Transcript', placeholder: 'Paste the full transcript here...', type: 'textarea' },
    ],
  },
];

export default function AiPage() {
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const tool = AI_TOOLS.find(t => t.id === activeTool);

  const mutation = useMutation({
    mutationFn: async () => {
      switch (activeTool) {
        case 'breakdown':
          return apiHelpers.ai.breakdownTask({ title: formData.title, description: formData.description });
        case 'bug':
          return apiHelpers.ai.explainBug({ error: formData.error, language: formData.language, code: formData.code });
        case 'roadmap':
          return apiHelpers.ai.roadmap({ projectName: formData.projectName, description: formData.description, timeframe: formData.timeframe });
        case 'docs':
          return apiHelpers.ai.generateDocs({ code: formData.code, language: formData.language, type: formData.type });
        case 'meeting':
          return apiHelpers.ai.meetingSummary(formData.transcript);
        default:
          throw new Error('Unknown tool');
      }
    },
    onSuccess: (res) => setResult(res.data.data.result),
    onError: (err: any) => toast.error(err.response?.data?.message || 'AI request failed'),
  });

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="font-display text-xl font-semibold text-[#f0f0ff] flex items-center gap-2">
          <Sparkles size={20} className="text-[#a78bfa]" />
          AI Assistant
        </h2>
        <p className="text-[#606080] text-sm mt-1">
          Claude-powered AI tools built into your workspace
        </p>
      </div>

      {!activeTool ? (
        /* Tool selection */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {AI_TOOLS.map((t, i) => (
            <motion.button
              key={t.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              onClick={() => { setActiveTool(t.id); setFormData({}); setResult(null); }}
              className={cn(
                'text-left p-5 rounded-xl border bg-gradient-to-br transition-all group',
                'hover:scale-[1.02] hover:shadow-lg',
                t.color, t.borderColor,
              )}
            >
              <div className="text-3xl mb-3">{t.icon}</div>
              <h3 className="font-display font-semibold text-[#f0f0ff] mb-2 flex items-center gap-2">
                {t.label}
                <ChevronRight size={14} className="text-[#606080] group-hover:translate-x-1 transition-transform" />
              </h3>
              <p className="text-xs text-[#a0a0c0] leading-relaxed">{t.description}</p>
            </motion.button>
          ))}
        </div>
      ) : (
        /* Tool interface */
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setActiveTool(null); setResult(null); }}
              className="text-[#606080] hover:text-[#f0f0ff] transition-colors text-sm"
            >
              ← Back
            </button>
            <span className="text-[#606080]">/</span>
            <span className="text-[#f0f0ff] font-medium text-sm flex items-center gap-2">
              {tool?.icon} {tool?.label}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Input form */}
            <div className="bg-[#13131e] border border-white/[0.07] rounded-xl p-5">
              <h3 className="font-display font-semibold text-[#f0f0ff] mb-4 text-sm">Input</h3>
              <div className="space-y-4">
                {tool?.fields.map(field => (
                  <div key={field.key}>
                    <label className="block text-xs text-[#606080] mb-1.5">{field.label}</label>
                    {field.type === 'textarea' ? (
                      <textarea
                        placeholder={field.placeholder}
                        value={formData[field.key] || ''}
                        onChange={e => setFormData(f => ({ ...f, [field.key]: e.target.value }))}
                        rows={field.key === 'code' || field.key === 'transcript' ? 6 : 3}
                        className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors resize-none font-mono text-xs"
                      />
                    ) : (
                      <input
                        type="text"
                        placeholder={field.placeholder}
                        value={formData[field.key] || ''}
                        onChange={e => setFormData(f => ({ ...f, [field.key]: e.target.value }))}
                        className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2.5 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors"
                      />
                    )}
                  </div>
                ))}

                <button
                  onClick={() => mutation.mutate()}
                  disabled={mutation.isPending || !Object.values(formData).some(v => v.trim())}
                  className="w-full py-2.5 bg-gradient-to-r from-[#6c63ff] to-[#8b5cf6] hover:from-[#5b52e0] hover:to-[#7c3aed] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  {mutation.isPending
                    ? <><Loader2 size={14} className="animate-spin" /> Generating...</>
                    : <><Sparkles size={14} /> Generate with AI</>
                  }
                </button>
              </div>
            </div>

            {/* Result */}
            <div className="bg-[#13131e] border border-white/[0.07] rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-[#f0f0ff] text-sm">AI Output</h3>
                {result && (
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs text-[#606080] hover:text-[#a0a0c0] transition-colors"
                  >
                    {copied ? <Check size={12} className="text-[#34d399]" /> : <Copy size={12} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>

              {mutation.isPending ? (
                <div className="flex flex-col items-center justify-center h-48 gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] flex items-center justify-center text-lg animate-pulse">
                    ⚡
                  </div>
                  <p className="text-[#606080] text-sm">AI is thinking...</p>
                  <div className="flex gap-1">
                    {[0,1,2].map(i => (
                      <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#6c63ff] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              ) : result ? (
                <div className="prose-dark text-sm overflow-y-auto max-h-[400px]">
                  <pre className="whitespace-pre-wrap font-sans text-[13px] text-[#d0d0e8] leading-relaxed">
                    {result}
                  </pre>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-center">
                  <p className="text-3xl mb-3">{tool?.icon}</p>
                  <p className="text-[#606080] text-sm">
                    Fill in the form and click Generate to see AI output
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
