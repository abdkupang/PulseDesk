import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Request interceptor — attach access token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = useAuthStore.getState().accessToken;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — refresh token on 401
let isRefreshing = false;
let failedQueue: Array<{ resolve: (val: any) => void; reject: (err: any) => void }> = [];

function processQueue(error: any, token: string | null) {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = useAuthStore.getState().refreshToken;
      if (!refreshToken) {
        useAuthStore.getState().logout();
        window.location.href = '/auth/login';
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, null, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        });

        const { accessToken, refreshToken: newRefresh } = data.data;
        useAuthStore.getState().setTokens(accessToken, newRefresh);

        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().logout();
        window.location.href = '/auth/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

// Typed API helpers
export const apiHelpers = {
  // Auth
  auth: {
    register: (data: any) => api.post('/auth/register', data),
    login: (data: any) => api.post('/auth/login', data),
    logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
    me: () => api.get('/auth/me'),
    forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
    resetPassword: (token: string, password: string) =>
      api.post('/auth/reset-password', { token, password }),
    setup2FA: () => api.get('/auth/2fa/setup'),
    verify2FA: (token: string) => api.post('/auth/2fa/verify', { token }),
  },

  // Users
  users: {
    me: () => api.get('/users/me'),
    update: (data: any) => api.patch('/users/me', data),
    changePassword: (data: any) => api.patch('/users/me/password', data),
  },

  // Organizations
  organizations: {
    get: (id: string) => api.get(`/organizations/${id}`),
    update: (id: string, data: any) => api.patch(`/organizations/${id}`, data),
    invite: (id: string, data: any) => api.post(`/organizations/${id}/members/invite`, data),
    removeMember: (id: string, userId: string) =>
      api.delete(`/organizations/${id}/members/${userId}`),
  },

  // Projects
  projects: {
    list: (orgId: string) => api.get(`/organizations/${orgId}/projects`),
    get: (orgId: string, id: string) => api.get(`/organizations/${orgId}/projects/${id}`),
    stats: (orgId: string, id: string) => api.get(`/organizations/${orgId}/projects/${id}/stats`),
    create: (orgId: string, data: any) => api.post(`/organizations/${orgId}/projects`, data),
    update: (orgId: string, id: string, data: any) =>
      api.patch(`/organizations/${orgId}/projects/${id}`, data),
    addMember: (orgId: string, id: string, data: any) =>
      api.post(`/organizations/${orgId}/projects/${id}/members`, data),
  },

  // Tasks
  tasks: {
    list: (projectId: string, query?: any) =>
      api.get(`/projects/${projectId}/tasks`, { params: query }),
    kanban: (projectId: string) => api.get(`/projects/${projectId}/tasks/kanban`),
    get: (projectId: string, id: string) => api.get(`/projects/${projectId}/tasks/${id}`),
    create: (projectId: string, data: any) => api.post(`/projects/${projectId}/tasks`, data),
    update: (projectId: string, id: string, data: any) =>
      api.patch(`/projects/${projectId}/tasks/${id}`, data),
    move: (projectId: string, id: string, data: any) =>
      api.patch(`/projects/${projectId}/tasks/${id}/move`, data),
    delete: (projectId: string, id: string) => api.delete(`/projects/${projectId}/tasks/${id}`),
    addComment: (projectId: string, id: string, content: string) =>
      api.post(`/projects/${projectId}/tasks/${id}/comments`, { content }),
  },

  // Clients
  clients: {
    list: (orgId: string) => api.get(`/organizations/${orgId}/clients`),
    get: (orgId: string, id: string) => api.get(`/organizations/${orgId}/clients/${id}`),
    create: (orgId: string, data: any) => api.post(`/organizations/${orgId}/clients`, data),
    update: (orgId: string, id: string, data: any) =>
      api.patch(`/organizations/${orgId}/clients/${id}`, data),
    delete: (orgId: string, id: string) => api.delete(`/organizations/${orgId}/clients/${id}`),
  },

  // Invoices
  invoices: {
    list: (orgId: string, query?: any) =>
      api.get(`/organizations/${orgId}/invoices`, { params: query }),
    get: (orgId: string, id: string) => api.get(`/organizations/${orgId}/invoices/${id}`),
    analytics: (orgId: string) => api.get(`/organizations/${orgId}/invoices/analytics`),
    create: (orgId: string, data: any) => api.post(`/organizations/${orgId}/invoices`, data),
    update: (orgId: string, id: string, data: any) =>
      api.patch(`/organizations/${orgId}/invoices/${id}`, data),
    markSent: (orgId: string, id: string) => api.patch(`/organizations/${orgId}/invoices/${id}/send`),
    markPaid: (orgId: string, id: string) => api.patch(`/organizations/${orgId}/invoices/${id}/pay`),
  },

  // Analytics
  analytics: {
    dashboard: (orgId: string) => api.get(`/analytics/dashboard/${orgId}`),
    project: (projectId: string) => api.get(`/analytics/projects/${projectId}`),
    timeReport: (params: any) => api.get('/analytics/time-report', { params }),
  },

  // AI
  ai: {
    breakdownTask: (data: any) => api.post('/ai/task-breakdown', data),
    planSprint: (data: any) => api.post('/ai/sprint-plan', data),
    roadmap: (data: any) => api.post('/ai/roadmap', data),
    explainBug: (data: any) => api.post('/ai/explain-bug', data),
    generateDocs: (data: any) => api.post('/ai/generate-docs', data),
    meetingSummary: (transcript: string) => api.post('/ai/meeting-summary', { transcript }),
    chat: (data: any) => api.post('/ai/chat', data),
    insights: (data: any) => api.post('/ai/insights', data),
  },

  // Notifications
  notifications: {
    list: (query?: any) => api.get('/notifications', { params: query }),
    unreadCount: () => api.get('/notifications/unread-count'),
    markRead: (id: string) => api.patch(`/notifications/${id}/read`),
    markAllRead: () => api.patch('/notifications/read-all'),
  },

  // Time tracking
  timeTracking: {
    logs: (query?: any) => api.get('/time-tracking/logs', { params: query }),
    running: () => api.get('/time-tracking/running'),
    weeklyStats: () => api.get('/time-tracking/weekly-stats'),
    start: (data: any) => api.post('/time-tracking/start', data),
    stop: (id: string) => api.patch(`/time-tracking/${id}/stop`),
    manual: (data: any) => api.post('/time-tracking/manual', data),
    delete: (id: string) => api.delete(`/time-tracking/${id}`),
  },

  // Files
  files: {
    list: (query: any) => api.get('/files', { params: query }),
    upload: (formData: FormData) =>
      api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }),
    delete: (id: string) => api.delete(`/files/${id}`),
  },
};
