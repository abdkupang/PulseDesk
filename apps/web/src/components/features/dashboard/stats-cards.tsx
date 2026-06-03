'use client';

import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, FolderKanban, Clock, DollarSign, CheckSquare } from 'lucide-react';

interface StatsCardsProps {
  data?: {
    activeProjects: number;
    weeklyHours: number;
    totalRevenue: number;
    activeTasks: number;
  };
  isLoading?: boolean;
}

const StatCard = ({
  label, value, icon: Icon, color, delta, deltaLabel, isLoading,
}: any) => (
  <div className={cn(
    'bg-[#13131e] border border-white/[0.07] rounded-xl p-5',
    'hover:border-white/[0.12] transition-all group',
  )}>
    {isLoading ? (
      <div className="space-y-3">
        <div className="skeleton h-4 w-20 rounded" />
        <div className="skeleton h-8 w-24 rounded" />
        <div className="skeleton h-3 w-16 rounded" />
      </div>
    ) : (
      <>
        <div className="flex items-start justify-between mb-3">
          <p className="text-[#606080] text-xs font-medium uppercase tracking-wider">{label}</p>
          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', color)}>
            <Icon size={15} />
          </div>
        </div>
        <p className="font-display text-2xl font-bold text-[#f0f0ff] mb-1">{value}</p>
        {delta !== undefined && (
          <div className="flex items-center gap-1 text-xs">
            {delta >= 0
              ? <TrendingUp size={11} className="text-[#34d399]" />
              : <TrendingDown size={11} className="text-[#f87171]" />
            }
            <span className={delta >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'}>
              {delta >= 0 ? '+' : ''}{delta}%
            </span>
            <span className="text-[#606080]">{deltaLabel}</span>
          </div>
        )}
      </>
    )}
  </div>
);

export function StatsCards({ data, isLoading }: StatsCardsProps) {
  const cards = [
    {
      label: 'Active Projects',
      value: data?.activeProjects ?? '—',
      icon: FolderKanban,
      color: 'bg-[#6c63ff]/15 text-[#a78bfa]',
      delta: 8,
      deltaLabel: 'vs last month',
    },
    {
      label: 'Active Tasks',
      value: data?.activeTasks ?? '—',
      icon: CheckSquare,
      color: 'bg-[#38bdf8]/15 text-[#38bdf8]',
      delta: 12,
      deltaLabel: 'this sprint',
    },
    {
      label: 'Hours This Week',
      value: data?.weeklyHours ? `${data.weeklyHours}h` : '—',
      icon: Clock,
      color: 'bg-[#34d399]/15 text-[#34d399]',
      delta: -4,
      deltaLabel: 'vs last week',
    },
    {
      label: 'Total Revenue',
      value: data?.totalRevenue
        ? `$${(data.totalRevenue / 1000).toFixed(1)}k`
        : '—',
      icon: DollarSign,
      color: 'bg-[#fbbf24]/15 text-[#fbbf24]',
      delta: 18,
      deltaLabel: 'vs last month',
    },
  ];

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} isLoading={isLoading} />
      ))}
    </div>
  );
}
