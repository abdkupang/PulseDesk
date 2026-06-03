'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface CreateTaskModalProps {
  projectId: string;
  defaultStatus?: string;
  onClose: () => void;
}

export function CreateTaskModal({ projectId, defaultStatus = 'BACKLOG', onClose }: CreateTaskModalProps) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: defaultStatus,
    priority: 'MEDIUM',
    assigneeId: '',
    dueDate: '',
    estimatedHours: '',
  });

  const mutation = useMutation({
    mutationFn: () =>
      apiHelpers.tasks.create(projectId, {
        ...form,
        estimatedHours: form.estimatedHours ? parseFloat(form.estimatedHours) : undefined,
        dueDate: form.dueDate || undefined,
        assigneeId: form.assigneeId || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      toast.success('Task created!');
      onClose();
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create task'),
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-lg bg-[#13131e] border border-white/[0.12] rounded-2xl overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07]">
            <h2 className="font-display font-semibold text-[#f0f0ff]">Create Task</h2>
            <button onClick={onClose} className="text-[#606080] hover:text-[#f0f0ff] transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Form */}
          <div className="px-6 py-5 space-y-4">
            <div>
              <input
                type="text"
                placeholder="Task title *"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-3 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors"
                autoFocus
              />
            </div>

            <div>
              <textarea
                placeholder="Description (optional)"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={3}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-3 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#606080] mb-1.5">Status</label>
                <select
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2.5 text-[#f0f0ff] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors"
                >
                  {['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'].map(s => (
                    <option key={s} value={s} className="bg-[#13131e]">
                      {s.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#606080] mb-1.5">Priority</label>
                <select
                  value={form.priority}
                  onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2.5 text-[#f0f0ff] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors"
                >
                  {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(p => (
                    <option key={p} value={p} className="bg-[#13131e]">{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#606080] mb-1.5">Due Date</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2.5 text-[#f0f0ff] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-[#606080] mb-1.5">Est. Hours</label>
                <input
                  type="number"
                  placeholder="e.g. 4"
                  value={form.estimatedHours}
                  onChange={e => setForm(f => ({ ...f, estimatedHours: e.target.value }))}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2.5 text-[#f0f0ff] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.07]">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-[#a0a0c0] hover:text-[#f0f0ff] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => mutation.mutate()}
              disabled={!form.title.trim() || mutation.isPending}
              className="px-5 py-2 bg-[#6c63ff] hover:bg-[#5b52e0] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-all flex items-center gap-2"
            >
              {mutation.isPending && <Loader2 size={14} className="animate-spin" />}
              Create Task
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
