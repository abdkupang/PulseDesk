'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth.store';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001';

let socketInstance: Socket | null = null;

export function useWebSocket() {
  const { accessToken, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const socketRef = useRef<Socket | null>(null);

  const connect = useCallback(() => {
    if (!isAuthenticated || !accessToken || socketInstance?.connected) return;

    socketInstance = io(WS_URL, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socketInstance;

    socketInstance.on('connect', () => {
      console.log('WebSocket connected');
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
    });

    // Task events
    socketInstance.on('task:created', (task: any) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', task.projectId] });
      queryClient.invalidateQueries({ queryKey: ['kanban', task.projectId] });
    });

    socketInstance.on('task:updated', (task: any) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', task.projectId] });
      queryClient.setQueryData(['task', task.id], task);
    });

    socketInstance.on('task:moved', (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['kanban', data.projectId] });
    });

    socketInstance.on('task:deleted', (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['kanban'] });
    });

    socketInstance.on('task:commented', (comment: any) => {
      queryClient.invalidateQueries({ queryKey: ['task', comment.taskId] });
    });

    // Notification events
    socketInstance.on('notification:new', (notification: any) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
      toast(notification.title || 'New notification', {
        icon: '🔔',
        duration: 4000,
      });
    });

    socketInstance.on('connect_error', (err) => {
      console.warn('WebSocket connection error:', err.message);
    });

  }, [accessToken, isAuthenticated, queryClient]);

  const disconnect = useCallback(() => {
    if (socketInstance) {
      socketInstance.disconnect();
      socketInstance = null;
    }
  }, []);

  const joinProject = useCallback((projectId: string) => {
    socketInstance?.emit('join:project', { projectId });
  }, []);

  const leaveProject = useCallback((projectId: string) => {
    socketInstance?.emit('leave:project', { projectId });
  }, []);

  const emitTyping = useCallback((taskId: string, projectId: string, isTyping: boolean) => {
    const event = isTyping ? 'typing:start' : 'typing:stop';
    socketInstance?.emit(event, { taskId, projectId });
  }, []);

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      connect();
    } else {
      disconnect();
    }
    return () => {
      // Don't disconnect on re-renders — only on unmount of root
    };
  }, [isAuthenticated, accessToken, connect, disconnect]);

  return {
    socket: socketRef.current,
    joinProject,
    leaveProject,
    emitTyping,
    isConnected: socketInstance?.connected || false,
  };
}
