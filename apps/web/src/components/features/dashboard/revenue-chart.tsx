'use client';

import { useQuery } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { TrendingUp } from 'lucide-react';

// Placeholder chart data until API is connected
const DEMO_DATA = [
  { month: 'Jan', revenue: 8500 },
  { month: 'Feb', revenue: 12400 },
  { month: 'Mar', revenue: 9800 },
  { month: 'Apr', revenue: 15600 },
  { month: 'May', revenue: 13200 },
  { month: 'Jun', revenue: 18900 },
  { month: 'Jul', revenue: 22100 },
  { month: 'Aug', revenue: 19800 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-[#1a1a28] border border-white/[0.12] rounded-lg px-3 py-2 text-xs">
        <p className="text-[#606080] mb-1">{label}</p>
        <p className="text-[#a78bfa] font-semibold">
          ${payload[0].value.toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

export function RevenueChart({ orgId }: { orgId?: string | null }) {
  return (
    <div className="bg-[#13131e] border border-white/[0.07] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
        <div>
          <h3 className="font-display font-semibold text-[#f0f0ff] text-sm">Revenue Overview</h3>
          <p className="text-[#606080] text-xs mt-0.5">Monthly paid invoices</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#34d399]">
          <TrendingUp size={13} />
          <span>+18% this month</span>
        </div>
      </div>
      <div className="p-5 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={DEMO_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6c63ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              dataKey="month"
              tick={{ fill: '#606080', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#606080', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v / 1000}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#6c63ff"
              strokeWidth={2}
              fill="url(#revenueGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
