'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { DndContext, DragEndEvent, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { KanbanColumn } from '@/components/features/kanban/kanban-column';
import { KanbanCard } from '@/components/features/kanban/kanban-card';
import { CreateTaskModal } from '@/components/features/kanban/create-task-modal';
import { Plus, Filter, LayoutGrid } from 'lucide-react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const COLUMNS = [
  { id: 'BACKLOG', label: 'Backlog', color: '#606080' },
  { id: 'TODO', label: 'To Do', color: '#a0a0c0' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: '#38bdf8' },
  { id: 'IN_REVIEW', label: 'In Review', color: '#fbbf24' },
  { id: 'DONE', label: 'Done', color: '#34d399' },
];

export default function KanbanPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const queryClient = useQueryClient();
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState('BACKLOG');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const { data: board, isLoading } = useQuery({
    queryKey: ['kanban', projectId],
    queryFn: () => apiHelpers.tasks.kanban(projectId).then(r => r.data.data),
    refetchInterval: 30000,
  });

  const moveMutation = useMutation({
    mutationFn: ({ taskId, status, position }: any) =>
      apiHelpers.tasks.move(projectId, taskId, { status, position }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban', projectId] });
    },
    onError: () => toast.error('Failed to move task'),
  });

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const newStatus = over.data?.current?.columnId || over.id;
    if (!newStatus) return;

    moveMutation.mutate({
      taskId: active.id as string,
      status: newStatus,
      position: Date.now(),
    });

    setActiveTaskId(null);
  }, [moveMutation]);

  const allTasks = Object.values(board || {}).flat() as any[];
  const activeTask = allTasks.find((t: any) => t.id === activeTaskId);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <LayoutGrid size={18} className="text-[#a78bfa]" />
          <h2 className="font-display font-semibold text-[#f0f0ff]">Kanban Board</h2>
          <span className="text-xs text-[#606080] bg-white/[0.05] px-2 py-0.5 rounded">
            {allTasks.length} tasks
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-1.5 text-sm text-[#a0a0c0] border border-white/[0.08] rounded-lg hover:bg-white/[0.04] transition-all">
            <Filter size={13} />
            Filter
          </button>
          <button
            onClick={() => { setDefaultStatus('BACKLOG'); setCreateModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-1.5 text-sm bg-[#6c63ff] hover:bg-[#5b52e0] text-white rounded-lg transition-all font-medium"
          >
            <Plus size={14} />
            New Task
          </button>
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto pb-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={(e) => setActiveTaskId(e.active.id as string)}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveTaskId(null)}
        >
          <div className="flex gap-4 h-full min-w-max">
            {COLUMNS.map((col, i) => (
              <motion.div
                key={col.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
              >
                <KanbanColumn
                  id={col.id}
                  label={col.label}
                  color={col.color}
                  tasks={board?.[col.id] || []}
                  isLoading={isLoading}
                  onAddTask={() => { setDefaultStatus(col.id); setCreateModalOpen(true); }}
                />
              </motion.div>
            ))}
          </div>

          <DragOverlay>
            {activeTask ? <KanbanCard task={activeTask} isDragging /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      {createModalOpen && (
        <CreateTaskModal
          projectId={projectId}
          defaultStatus={defaultStatus}
          onClose={() => setCreateModalOpen(false)}
        />
      )}
    </div>
  );
}
