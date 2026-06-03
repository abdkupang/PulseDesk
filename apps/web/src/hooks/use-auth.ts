'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { apiHelpers } from '@/lib/api';
import toast from 'react-hot-toast';

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    user, isAuthenticated, currentOrgId, accessToken,
    setUser, setTokens, logout: storeLogout, setCurrentOrg,
  } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (data: { email: string; password: string; totpCode?: string }) =>
      apiHelpers.auth.login(data),
    onSuccess: (res) => {
      const { user, accessToken, refreshToken, requiresTwoFactor } = res.data.data;
      if (requiresTwoFactor) {
        return { requiresTwoFactor: true };
      }
      setTokens(accessToken, refreshToken);
      setUser(user);
      toast.success(`Welcome back, ${user.name}!`);
      router.push('/dashboard');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Login failed');
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: { name: string; email: string; password: string }) =>
      apiHelpers.auth.register(data),
    onSuccess: (res) => {
      const { user, accessToken, refreshToken } = res.data.data;
      setTokens(accessToken, refreshToken);
      setUser(user);
      toast.success('Account created! Welcome to PulseDesk 🎉');
      router.push('/dashboard');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Registration failed');
    },
  });

  const logout = useCallback(async () => {
    try {
      const rt = useAuthStore.getState().refreshToken;
      if (rt) await apiHelpers.auth.logout(rt);
    } catch {}
    storeLogout();
    queryClient.clear();
    router.push('/auth/login');
    toast.success('Logged out successfully');
  }, [storeLogout, queryClient, router]);

  return {
    user,
    isAuthenticated,
    currentOrgId,
    login: loginMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutate,
    isRegistering: registerMutation.isPending,
    logout,
  };
}
