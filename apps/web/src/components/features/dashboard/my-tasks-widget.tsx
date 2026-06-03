'use client';

import { CheckSquare, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: 'bg-[#f87171]/15 text-[#f87171]',
  HIGH: 'bg-[#fbbf24]/15 text-[#fbbf24]',
  MEDIUM: 'bg-[#38bdf8]/15 text-[#38bdf8]',
  LOW: 'bg-[#34d399]/15 text-[#34d399]',
};

const STATUS_COLORS: Record<string, string> = {
  TODO: 'bg-[#a0a0c0]/15 text-[#a0a0c0]',
  IN_PROGRESS: 'bg-[#38bdf8]/15 text-[#38bdf8]',
  IN_REVIEW: 'bg-[#fbbf24]/15 text-[#fbbf24]',
};

export function MyTasksWidget({ tasks, isLoading }: { tasks?: any[]; isLoading?: boolean }) {
  return (
    <div className="bg-[#13131e] border border-white/[0.07] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-2">
          <CheckSquare size={15} className="text-[#38bdf8]" />
          <h3 className="font-display font-semibold text-[#f0f0ff] text-sm">My Tasks</h3>
        </div>
        <Link href="/dashboard/tasks" className="text-xs text-[#6c63ff] hover:text-[#a78bfa] flex items-center gap-1 transition-colors">
          View all <ArrowRight size={12} />
        </Link>
      </div>

      <div className="divide-y divide-white/[0.04]">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3">
              <div className="skeleton w-4 h-4 rounded" />
              <div className="flex-1 space-y-1">
                <div className="skeleton h-3 w-3/4 rounded" />
                <div className="skeleton h-3 w-1/3 rounded" />
              </div>
            </div>
          ))
        ) : tasks?.length ? (
          tasks.map((task: any) => (
            <div
              key={task.id}
              className="flex items-start gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors"
            >
              <div className="w-4 h-4 rounded border border-white/20 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#f0f0ff] truncate leading-snug">{task.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  {task.project && (
                    <span className="text-[10px] text-[#606080]">{task.project.name}</span>
                  )}
                  <span className={cn(
                    'text-[10px] px-1.5 py-0.5 rounded font-medium',
                    PRIORITY_COLORS[task.priority] || 'text-[#606080]',
                  )}>
                    {task.priority}
                  </span>
                  <span className={cn(
                    'text-[10px] px-1.5 py-0.5 rounded font-medium',
                    STATUS_COLORS[task.status] || 'text-[#606080]',
                  )}>
                    {task.status?.replace('_', ' ')}
                  </span>
                </div>
              </div>
              {task.dueDate && (
                <span className="text-[10px] text-[#606080] flex-shrink-0">
                  {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              )}
            </div>
          ))
        ) : (
          <div className="px-5 py-8 text-center text-[#606080] text-sm">
            🎉 No pending tasks
          </div>
        )}
      </div>
    </div>
  );
}


