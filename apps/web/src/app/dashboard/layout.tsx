'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useUIStore } from '@/store/ui.store';
import { Sidebar } from '@/components/layout/sidebar';
import { TopBar } from '@/components/layout/topbar';
import { AiPanel } from '@/components/features/ai/ai-panel';
import { useWebSocket } from '@/hooks/use-websocket';
import { cn } from '@/lib/utils';

import { NotificationsPanel } from '@/components/layout/notifications-panel';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const { sidebarCollapsed, aiPanelOpen } = useUIStore();
  const router = useRouter();

  // Initialize WebSocket
  useWebSocket();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050508] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] flex items-center justify-center text-xl animate-pulse">
            ⚡
          </div>
          <p className="text-[#606080] text-sm">Loading PulseDesk...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050508] flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div
        className={cn(
          'flex-1 flex flex-col min-h-screen transition-all duration-300',
          sidebarCollapsed ? 'ml-[60px]' : 'ml-[240px]',
          aiPanelOpen ? 'mr-[360px]' : 'mr-0',
        )}
      >
        <TopBar />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>

      {/* AI Panel */}
      {aiPanelOpen && <AiPanel />}
      
      {/* Notifications Panel */}
      <NotificationsPanel />
    </div>
  );
}
