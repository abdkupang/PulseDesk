'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { KanbanCard } from './kanban-card';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KanbanColumnProps {
  id: string;
  label: string;
  color: string;
  tasks: any[];
  isLoading?: boolean;
  onAddTask?: () => void;
}

export function KanbanColumn({ id, label, color, tasks, isLoading, onAddTask }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { columnId: id },
  });

  return (
    <div
      className={cn(
        'w-72 flex flex-col rounded-xl border transition-all duration-200',
        isOver
          ? 'border-[#6c63ff]/40 bg-[#6c63ff]/5'
          : 'border-white/[0.07] bg-[#0f0f18]',
      )}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: color }} />
          <span className="text-sm font-medium text-[#f0f0ff]">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#606080] bg-white/[0.06] px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
          <button
            onClick={onAddTask}
            className="w-5 h-5 rounded flex items-center justify-center text-[#606080] hover:text-[#f0f0ff] hover:bg-white/[0.08] transition-all"
          >
            <Plus size={13} />
          </button>
        </div>
      </div>

      {/* Tasks */}
      <div
        ref={setNodeRef}
        className="flex-1 p-2 space-y-2 min-h-[400px] overflow-y-auto"
      >
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-24 w-full rounded-lg" />
          ))
        ) : (
          <SortableContext
            items={tasks.map(t => t.id)}
            strategy={verticalListSortingStrategy}
          >
            {tasks.map((task) => (
              <KanbanCard key={task.id} task={task} />
            ))}
          </SortableContext>
        )}

        {!isLoading && tasks.length === 0 && (
          <div
            className="flex flex-col items-center justify-center h-24 rounded-lg border border-dashed border-white/[0.08] text-[#606080] text-xs cursor-pointer hover:border-white/[0.15] transition-all"
            onClick={onAddTask}
          >
            <Plus size={16} className="mb-1" />
            Add task
          </div>
        )}
      </div>
    </div>
  );
}
