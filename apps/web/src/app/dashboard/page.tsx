'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { apiHelpers } from '@/lib/api';
import { StatsCards } from '@/components/features/dashboard/stats-cards';
import { ActivityFeed } from '@/components/features/dashboard/activity-feed';
import { MyTasksWidget } from '@/components/features/dashboard/my-tasks-widget';
import { RevenueChart } from '@/components/features/dashboard/revenue-chart';
import { ProjectsOverview } from '@/components/features/dashboard/projects-overview';
import { motion } from 'framer-motion';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
};

export default function DashboardPage() {
  const { user, currentOrgId } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', currentOrgId],
    queryFn: () =>
      apiHelpers.analytics.dashboard(currentOrgId!).then(r => r.data.data),
    enabled: !!currentOrgId,
  });

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="font-display text-2xl font-semibold text-[#f0f0ff]">
          {greeting}, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className="text-[#606080] text-sm mt-1">
          Here's what's happening across your workspace today.
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
        <StatsCards data={data?.stats} isLoading={isLoading} />
      </motion.div>

      {/* Main grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left - My tasks + Activity */}
        <div className="col-span-2 space-y-6">
          <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible">
            <RevenueChart orgId={currentOrgId} />
          </motion.div>
          <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible">
            <MyTasksWidget tasks={data?.myTasks} isLoading={isLoading} />
          </motion.div>
        </div>

        {/* Right - Activity feed + Projects */}
        <div className="space-y-6">
          <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible">
            <ProjectsOverview orgId={currentOrgId} />
          </motion.div>
          <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible">
            <ActivityFeed activities={data?.recentActivity} isLoading={isLoading} />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
