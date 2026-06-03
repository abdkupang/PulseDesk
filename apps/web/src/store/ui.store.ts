import { create } from 'zustand';

interface UIState {
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  aiPanelOpen: boolean;
  activeProjectId: string | null;
  notificationsPanelOpen: boolean;
  searchQuery: string;

  // Actions
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  toggleCommandPalette: () => void;
  toggleAiPanel: () => void;
  setActiveProject: (id: string | null) => void;
  toggleNotifications: () => void;
  setSearchQuery: (q: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  aiPanelOpen: false,
  activeProjectId: null,
  notificationsPanelOpen: false,
  searchQuery: '',

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
  toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
  toggleAiPanel: () => set((s) => ({ aiPanelOpen: !s.aiPanelOpen })),
  setActiveProject: (id) => set({ activeProjectId: id }),
  toggleNotifications: () => set((s) => ({ notificationsPanelOpen: !s.notificationsPanelOpen })),
  setSearchQuery: (q) => set({ searchQuery: q }),
}));
