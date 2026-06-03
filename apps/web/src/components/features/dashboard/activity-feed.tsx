'use client';

import { formatDistanceToNow } from 'date-fns';
import { Activity, CheckSquare, MessageSquare, UserPlus, FolderKanban } from 'lucide-react';

const ACTIVITY_ICONS: Record<string, any> = {
  TASK_CREATED: CheckSquare,
  TASK_STATUS_CHANGED: Activity,
  COMMENT_ADDED: MessageSquare,
  MEMBER_JOINED: UserPlus,
  PROJECT_CREATED: FolderKanban,
};

const ACTIVITY_COLORS: Record<string, string> = {
  TASK_CREATED: 'text-[#38bdf8] bg-[#38bdf8]/10',
  TASK_STATUS_CHANGED: 'text-[#a78bfa] bg-[#6c63ff]/10',
  COMMENT_ADDED: 'text-[#34d399] bg-[#34d399]/10',
  MEMBER_JOINED: 'text-[#fbbf24] bg-[#fbbf24]/10',
  PROJECT_CREATED: 'text-[#f472b6] bg-[#f472b6]/10',
};

const ACTIVITY_LABELS: Record<string, (meta: any) => string> = {
  TASK_CREATED: (m) => `Created "${m.taskTitle}"`,
  TASK_STATUS_CHANGED: (m) => `Moved "${m.taskTitle}" to ${m.to?.replace('_', ' ')}`,
  COMMENT_ADDED: (m) => `Commented on a task`,
  MEMBER_JOINED: (m) => `Joined the workspace`,
  PROJECT_CREATED: (m) => `Created project`,
};

export function ActivityFeed({ activities, isLoading }: { activities?: any[]; isLoading?: boolean }) {
  return (
    <div className="bg-[#13131e] border border-white/[0.07] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
        <h3 className="font-display font-semibold text-[#f0f0ff] text-sm">Recent Activity</h3>
        <Activity size={14} className="text-[#606080]" />
      </div>

      <div className="divide-y divide-white/[0.04] max-h-80 overflow-y-auto">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 px-5 py-3">
              <div className="skeleton w-7 h-7 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="skeleton h-3 w-3/4 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
            </div>
          ))
        ) : activities?.length ? (
          activities.map((activity: any) => {
            const Icon = ACTIVITY_ICONS[activity.type] || Activity;
            const colorClass = ACTIVITY_COLORS[activity.type] || 'text-[#606080] bg-white/[0.05]';
            const label = ACTIVITY_LABELS[activity.type]?.(activity.metadata) || activity.type;

            return (
              <div key={activity.id} className="flex items-start gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                  <Icon size={13} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#f0f0ff] leading-snug">
                    <span className="font-medium">{activity.user?.name}</span>{' '}
                    <span className="text-[#a0a0c0]">{label}</span>
                  </p>
                  {activity.project && (
                    <p className="text-[10px] text-[#606080] mt-0.5">in {activity.project.name}</p>
                  )}
                  <p className="text-[10px] text-[#606080] mt-0.5">
                    {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="px-5 py-8 text-center text-[#606080] text-sm">
            No recent activity
          </div>
        )}
      </div>
    </div>
  );
}
