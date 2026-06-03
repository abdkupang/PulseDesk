'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { Play, Square, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TimerWidget() {
  const queryClient = useQueryClient();
  const [elapsed, setElapsed] = useState(0);

  const { data: runningTimer } = useQuery({
    queryKey: ['timer', 'running'],
    queryFn: () => apiHelpers.timeTracking.running().then(r => r.data.data),
    refetchInterval: 60000,
  });

  useEffect(() => {
    if (!runningTimer) { setElapsed(0); return; }
    const startMs = new Date(runningTimer.startedAt).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - startMs) / 1000));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [runningTimer]);

  const stopMutation = useMutation({
    mutationFn: () => apiHelpers.timeTracking.stop(runningTimer!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timer'] });
      queryClient.invalidateQueries({ queryKey: ['time-logs'] });
      toast.success(`Logged ${formatDuration(elapsed)}`);
    },
  });

  if (!runningTimer) return null;

  return (
    <div className={cn(
      'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm',
      'bg-[#34d399]/10 border border-[#34d399]/20',
    )}>
      <div className="w-1.5 h-1.5 rounded-full bg-[#34d399] animate-pulse" />
      <Clock size={13} className="text-[#34d399]" />
      <span className="font-mono text-[#34d399] font-medium text-xs">
        {formatDuration(elapsed)}
      </span>
      {runningTimer.project && (
        <span className="text-[#606080] text-xs hidden md:block truncate max-w-24">
          {runningTimer.project.name}
        </span>
      )}
      <button
        onClick={() => stopMutation.mutate()}
        className="text-[#f87171] hover:text-red-400 transition-colors"
        title="Stop timer"
      >
        <Square size={12} />
      </button>
    </div>
  );
}
