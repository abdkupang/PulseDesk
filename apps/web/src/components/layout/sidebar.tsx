'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/ui.store';
import { useAuthStore } from '@/store/auth.store';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, FolderKanban, CheckSquare, Users,
  FileText, BarChart2, Bot, Settings, Clock,
  ChevronLeft, ChevronRight, LogOut, Bell, Sparkles,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import Image from 'next/image';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderKanban },
  { href: '/dashboard/tasks', label: 'My Tasks', icon: CheckSquare },
  { href: '/dashboard/clients', label: 'Clients', icon: Users },
  { href: '/dashboard/invoices', label: 'Invoices', icon: FileText },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart2 },
  { href: '/dashboard/ai', label: 'AI Assistant', icon: Sparkles },
];

const bottomItems = [
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, toggleAiPanel } = useUIStore();
  const { user } = useAuthStore();
  const { logout } = useAuth();

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === href : pathname.startsWith(href);

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 bottom-0 z-50 flex flex-col',
        'bg-[#0a0a10] border-r border-white/[0.07]',
        'transition-all duration-300',
        sidebarCollapsed ? 'w-[60px]' : 'w-[240px]',
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          'flex items-center h-16 px-4 border-b border-white/[0.07]',
          sidebarCollapsed ? 'justify-center' : 'gap-3',
        )}
      >
        <Link
          href="/dashboard"
          className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] flex items-center justify-center text-base font-bold text-white shadow-[0_0_20px_rgba(108,99,255,0.4)] flex-shrink-0"
        >
          ⚡
        </Link>
        {!sidebarCollapsed && (
          <span className="font-display font-bold text-[#f0f0ff] text-lg tracking-tight">
            PulseDesk
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        <ul className="space-y-0.5 px-2">
          {navItems.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  'flex items-center gap-3 px-2 py-2 rounded-lg text-sm transition-all duration-150',
                  sidebarCollapsed ? 'justify-center' : '',
                  isActive(href)
                    ? 'bg-[#6c63ff]/15 text-[#a78bfa] font-medium'
                    : 'text-[#a0a0c0] hover:bg-white/[0.05] hover:text-[#f0f0ff]',
                )}
                title={sidebarCollapsed ? label : undefined}
              >
                <Icon size={16} className="flex-shrink-0" />
                {!sidebarCollapsed && <span>{label}</span>}
                {!sidebarCollapsed && isActive(href) && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#6c63ff]" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        {/* AI Quick Access */}
        {!sidebarCollapsed && (
          <div className="px-2 mt-4">
            <button
              onClick={toggleAiPanel}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#6c63ff]/10 border border-[#6c63ff]/20 text-[#a78bfa] text-sm hover:bg-[#6c63ff]/15 transition-all"
            >
              <Bot size={16} />
              <span>Ask AI</span>
              <span className="ml-auto text-xs bg-[#6c63ff]/20 px-1.5 py-0.5 rounded">⌘K</span>
            </button>
          </div>
        )}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-white/[0.07]">
        {/* Bottom nav items */}
        <ul className="px-2 py-2 space-y-0.5">
          {bottomItems.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  'flex items-center gap-3 px-2 py-2 rounded-lg text-sm transition-all',
                  sidebarCollapsed ? 'justify-center' : '',
                  isActive(href)
                    ? 'bg-[#6c63ff]/15 text-[#a78bfa]'
                    : 'text-[#a0a0c0] hover:bg-white/[0.05] hover:text-[#f0f0ff]',
                )}
                title={sidebarCollapsed ? label : undefined}
              >
                <Icon size={16} />
                {!sidebarCollapsed && <span>{label}</span>}
              </Link>
            </li>
          ))}
        </ul>

        {/* User profile */}
        <div
          className={cn(
            'flex items-center px-3 py-3',
            sidebarCollapsed ? 'justify-center' : 'gap-2',
          )}
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6c63ff] to-[#8b5cf6] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          {!sidebarCollapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#f0f0ff] truncate">{user?.name}</p>
                <p className="text-[10px] text-[#606080] truncate">{user?.email}</p>
              </div>
              <button
                onClick={logout}
                className="text-[#606080] hover:text-[#f87171] transition-colors p-1"
                title="Logout"
              >
                <LogOut size={14} />
              </button>
            </>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={toggleSidebar}
          className="w-full flex items-center justify-center py-2 text-[#606080] hover:text-[#a0a0c0] hover:bg-white/[0.04] transition-all border-t border-white/[0.07]"
        >
          {sidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>
    </aside>
  );
}
