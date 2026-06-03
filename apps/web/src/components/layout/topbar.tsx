'use client';

import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/ui.store';
import { useAuthStore } from '@/store/auth.store';
import { Bell, Search, Sparkles, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { cn } from '@/lib/utils';
import { TimerWidget } from '@/components/features/time-tracking/timer-widget';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/projects': 'Projects',
  '/dashboard/tasks': 'My Tasks',
  '/dashboard/clients': 'Clients',
  '/dashboard/invoices': 'Invoices',
  '/dashboard/analytics': 'Analytics',
  '/dashboard/ai': 'AI Assistant',
  '/dashboard/settings': 'Settings',
};

export function TopBar() {
  const pathname = usePathname();
  const { toggleAiPanel, toggleNotifications, aiPanelOpen } = useUIStore();
  const { user } = useAuthStore();

  const title = PAGE_TITLES[pathname] ||
    Object.entries(PAGE_TITLES).find(([key]) => pathname.startsWith(key))?.[1] ||
    'PulseDesk';

  const { data: unreadData } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () => apiHelpers.notifications.unreadCount().then(r => r.data.data),
    refetchInterval: 30000,
  });

  const unreadCount = unreadData?.count || 0;

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/[0.07] bg-[#050508]/80 backdrop-blur-sm sticky top-0 z-40">
      {/* Page title */}
      <div>
        <h1 className="font-display font-semibold text-[#f0f0ff] text-lg">{title}</h1>
        <p className="text-[11px] text-[#606080] mt-0.5">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long', month: 'long', day: 'numeric',
          })}
        </p>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* Timer */}
        <TimerWidget />

        {/* Search */}
        <button className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-lg text-[#606080] text-sm hover:bg-white/[0.07] transition-all">
          <Search size={14} />
          <span className="hidden md:block">Search...</span>
          <span className="hidden md:block text-xs bg-white/[0.08] px-1 rounded">⌘K</span>
        </button>

        {/* AI toggle */}
        <button
          onClick={toggleAiPanel}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-all',
            aiPanelOpen
              ? 'bg-[#6c63ff]/20 text-[#a78bfa] border border-[#6c63ff]/30'
              : 'bg-white/[0.04] border border-white/[0.08] text-[#a0a0c0] hover:bg-white/[0.07]',
          )}
        >
          <Sparkles size={14} />
          <span className="hidden md:block">AI</span>
        </button>

        {/* Notifications */}
        <button
          onClick={toggleNotifications}
          className="relative w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.08] text-[#a0a0c0] hover:bg-white/[0.07] transition-all"
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#6c63ff] rounded-full text-[9px] font-bold text-white flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6c63ff] to-[#8b5cf6] flex items-center justify-center text-sm font-bold text-white cursor-pointer hover:ring-2 hover:ring-[#6c63ff]/50 transition-all">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
