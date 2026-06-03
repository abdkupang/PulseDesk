'use client';

import { useQuery } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { MyTasksWidget } from '@/components/features/dashboard/my-tasks-widget';

export default function TasksPage() {
  const { data: tasks, isLoading } = useQuery({
    queryKey: ['all-tasks'],
    queryFn: () => apiHelpers.tasks.list().then(r => r.data.data),
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#f0f0ff]">My Tasks</h1>
        <p className="text-[#606080] text-sm mt-1">View and manage all your assigned tasks across projects.</p>
      </div>
      <div className="max-w-3xl">
        <MyTasksWidget tasks={tasks} isLoading={isLoading} />
      </div>
    </div>
  );
}
