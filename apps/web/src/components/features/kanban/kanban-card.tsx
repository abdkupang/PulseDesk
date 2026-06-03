'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '@/lib/utils';
import { MessageSquare, Paperclip, Calendar, GripVertical } from 'lucide-react';
import { format } from 'date-fns';

const PRIORITY_STYLES: Record<string, string> = {
  CRITICAL: 'text-[#f87171] bg-[#f87171]/10',
  HIGH: 'text-[#fbbf24] bg-[#fbbf24]/10',
  MEDIUM: 'text-[#38bdf8] bg-[#38bdf8]/10',
  LOW: 'text-[#34d399] bg-[#34d399]/10',
};

interface KanbanCardProps {
  task: any;
  isDragging?: boolean;
}

export function KanbanCard({ task, isDragging }: KanbanCardProps) {
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging: isSortDragging,
  } = useSortable({
    id: task.id,
    data: { task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isBeingDragged = isDragging || isSortDragging;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={cn(
        'bg-[#13131e] border rounded-lg p-3 group',
        'hover:border-[#6c63ff]/30 transition-all duration-150',
        isBeingDragged
          ? 'opacity-50 border-[#6c63ff]/50 shadow-lg'
          : 'border-white/[0.07]',
      )}
    >
      {/* Drag handle + priority */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div
          {...listeners}
          className="opacity-0 group-hover:opacity-100 text-[#606080] hover:text-[#a0a0c0] cursor-grab active:cursor-grabbing transition-opacity mt-0.5"
        >
          <GripVertical size={13} />
        </div>

        <p className="flex-1 text-[13px] text-[#f0f0ff] leading-snug font-medium">
          {task.title}
        </p>

        <span className={cn(
          'text-[10px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 uppercase tracking-wide',
          PRIORITY_STYLES[task.priority] || 'text-[#606080]',
        )}>
          {task.priority}
        </span>
      </div>

      {/* Labels */}
      {task.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.labels.map((label: string) => (
            <span
              key={label}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[#6c63ff]/15 text-[#a78bfa]"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-3 text-[#606080]">
          {task._count?.comments > 0 && (
            <span className="flex items-center gap-1 text-[11px]">
              <MessageSquare size={11} />
              {task._count.comments}
            </span>
          )}
          {task._count?.subTasks > 0 && (
            <span className="text-[11px]">{task._count.subTasks} sub</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {task.dueDate && (
            <span className="flex items-center gap-1 text-[10px] text-[#606080]">
              <Calendar size={10} />
              {format(new Date(task.dueDate), 'MMM d')}
            </span>
          )}

          {task.assignee && (
            <div
              className="w-5 h-5 rounded-full bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] flex items-center justify-center text-[9px] font-bold text-white"
              title={task.assignee.name}
            >
              {task.assignee.name?.charAt(0)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
