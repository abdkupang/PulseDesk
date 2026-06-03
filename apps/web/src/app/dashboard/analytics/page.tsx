'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { apiHelpers } from '@/lib/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { BarChart2, Clock, TrendingUp, Target } from 'lucide-react';
import { motion } from 'framer-motion';

const COLORS = ['#6c63ff', '#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#f87171'];

export default function AnalyticsPage() {
  const { currentOrgId } = useAuthStore();

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['dashboard', currentOrgId],
    queryFn: () => apiHelpers.analytics.dashboard(currentOrgId!).then(r => r.data.data),
    enabled: !!currentOrgId,
  });

  const tasksByStatus = dashData?.tasksByStatus || [
    { status: 'BACKLOG', _count: { id: 12 } },
    { status: 'TODO', _count: { id: 8 } },
    { status: 'IN_PROGRESS', _count: { id: 15 } },
    { status: 'IN_REVIEW', _count: { id: 6 } },
    { status: 'DONE', _count: { id: 32 } },
  ];

  const pieData = tasksByStatus.map((s: any) => ({
    name: s.status?.replace('_', ' '),
    value: s._count?.id || 0,
  }));

  const weekData = [
    { day: 'Mon', hours: 7.5 },
    { day: 'Tue', hours: 8.2 },
    { day: 'Wed', hours: 6.8 },
    { day: 'Thu', hours: 9.1 },
    { day: 'Fri', hours: 7.4 },
    { day: 'Sat', hours: 3.2 },
    { day: 'Sun', hours: 1.5 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart2 size={20} className="text-[#a78bfa]" />
        <h2 className="font-display text-xl font-semibold text-[#f0f0ff]">Analytics</h2>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Completion Rate', value: '68%', icon: Target, color: 'text-[#34d399] bg-[#34d399]/10', delta: '+5%' },
          { label: 'Avg. Sprint Velocity', value: '28 pts', icon: TrendingUp, color: 'text-[#6c63ff] bg-[#6c63ff]/10', delta: '+12%' },
          { label: 'Weekly Hours', value: `${dashData?.stats?.weeklyHours || 43.7}h`, icon: Clock, color: 'text-[#38bdf8] bg-[#38bdf8]/10', delta: '-4%' },
          { label: 'Team Productivity', value: '94%', icon: BarChart2, color: 'text-[#fbbf24] bg-[#fbbf24]/10', delta: '+2%' },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-[#13131e] border border-white/[0.07] rounded-xl p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <p className="text-xs text-[#606080] font-medium uppercase tracking-wider">{kpi.label}</p>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${kpi.color}`}>
                <kpi.icon size={14} />
              </div>
            </div>
            <p className="font-display text-2xl font-bold text-[#f0f0ff] mb-1">{kpi.value}</p>
            <p className="text-xs text-[#34d399]">{kpi.delta} this month</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-5">
        {/* Weekly hours bar chart */}
        <div className="bg-[#13131e] border border-white/[0.07] rounded-xl p-5">
          <h3 className="font-display font-semibold text-[#f0f0ff] text-sm mb-4">
            Hours Logged This Week
          </h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" tick={{ fill: '#606080', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#606080', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}h`} />
                <Tooltip
                  contentStyle={{
                    background: '#1a1a28', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', fontSize: '12px', color: '#f0f0ff',
                  }}
                  formatter={(v) => [`${v}h`, 'Hours']}
                />
                <Bar dataKey="hours" fill="#6c63ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task status pie */}
        <div className="bg-[#13131e] border border-white/[0.07] rounded-xl p-5">
          <h3 className="font-display font-semibold text-[#f0f0ff] text-sm mb-4">
            Tasks by Status
          </h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="45%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1a1a28', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', fontSize: '12px', color: '#f0f0ff',
                  }}
                />
                <Legend
                  formatter={(v) => <span style={{ color: '#a0a0c0', fontSize: '11px' }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
