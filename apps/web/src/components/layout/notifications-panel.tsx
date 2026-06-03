'use client';

import { useQuery } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';
import { useUIStore } from '@/store/ui.store';
import { X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function NotificationsPanel() {
  const { notificationsOpen, toggleNotifications } = useUIStore();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiHelpers.notifications.list().then(r => r.data.data),
    enabled: notificationsOpen,
  });

  return (
    <AnimatePresence>
      {notificationsOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={toggleNotifications}
          />
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-[380px] bg-[#0a0a10] border-l border-white/[0.07] z-50 flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/[0.07]">
              <h2 className="font-display font-semibold text-[#f0f0ff]">Notifications</h2>
              <div className="flex gap-2">
                <button className="p-1.5 hover:bg-white/[0.05] rounded-md text-[#606080] hover:text-[#a0a0c0] transition-colors" title="Mark all as read">
                  <Check size={16} />
                </button>
                <button onClick={toggleNotifications} className="p-1.5 hover:bg-white/[0.05] rounded-md text-[#606080] hover:text-[#a0a0c0] transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {isLoading ? (
                <div className="text-center text-[#606080] text-sm py-10">Loading...</div>
              ) : data?.length ? (
                data.map((n: any) => (
                  <div key={n.id} className={`p-4 rounded-xl border ${n.read ? 'bg-[#13131e] border-white/[0.05]' : 'bg-[#6c63ff]/10 border-[#6c63ff]/20'}`}>
                    <h4 className={`text-sm font-medium ${n.read ? 'text-[#a0a0c0]' : 'text-[#f0f0ff]'}`}>{n.title}</h4>
                    <p className="text-xs text-[#606080] mt-1">{n.message}</p>
                  </div>
                ))
              ) : (
                <div className="text-center text-[#606080] text-sm py-10">No new notifications</div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
