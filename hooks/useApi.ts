'use client';

import { useAuth } from '@clerk/nextjs';
import { useCallback } from 'react';
import api from '@/lib/api';

export function useApi() {
  const { getToken } = useAuth();

  const callApi = useCallback(
    async (
      endpoint: string,
      options: RequestInit = {}
    ) => {
      // Get the session JWT token
      const token = await getToken();
      
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'}${endpoint}`,
        {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            ...options.headers,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({
          detail: 'An error occurred',
        }));
        throw new Error(error.detail || `API Error: ${response.statusText}`);
      }

      return response.json();
    },
    [getToken]
  );

  return {
    callApi,
    // Convenience methods
    auth: {
      // Sync with backend after Clerk authentication
      syncWithBackend: async () => {
        const token = await getToken();
        if (!token) throw new Error('No Clerk token available');
        
        return callApi('/auth/signin', {
          method: 'POST',
          body: JSON.stringify({ clerk_token: token }),
        });
      },
      me: () => callApi('/auth/me'),
      signOut: () => callApi('/auth/signout', { method: 'POST' }),
      checkPasswordStrength: (password: string, email?: string, username?: string) =>
        callApi('/auth/password/check-strength', {
          method: 'POST',
          body: JSON.stringify({ password, email, username }),
        }),
      validateToken: async () => {
        const token = await getToken();
        if (!token) throw new Error('No token available');
        
        return callApi('/auth/validate-token', {
          method: 'POST',
          body: JSON.stringify({ token }),
        });
      },
    },
    mfa: {
      setup: (mfaType: 'totp' | 'sms' | 'email') =>
        callApi(`/auth/mfa/setup?mfa_type=${mfaType}`, {
          method: 'POST',
        }),
      verify: (code: string, mfaType: string) =>
        callApi('/auth/mfa/verify', {
          method: 'POST',
          body: JSON.stringify({ code, mfa_type: mfaType }),
        }),
    },
    sessions: {
      list: () => callApi('/sessions'),
      get: (sessionId: string) => callApi(`/sessions/${sessionId}`),
      revoke: (sessionId: string) => 
        callApi(`/sessions/${sessionId}`, { method: 'DELETE' }),
      revokeAll: () => callApi('/sessions/revoke-all', { method: 'POST' }),
    },
    organizations: {
      list: () => callApi('/organizations'),
      create: (data: { name: string; slug?: string }) =>
        callApi('/organizations', {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      get: (id: string) => callApi(`/organizations/${id}`),
      listMembers: (orgId: string) => callApi(`/organizations/${orgId}/members`),
      inviteMember: (orgId: string, email: string, role: string) =>
        callApi(`/organizations/${orgId}/invitations`, {
          method: 'POST',
          body: JSON.stringify({ email, role }),
        }),
    },
    users: {
      list: (params?: { limit?: number; offset?: number; email?: string }) => {
        const queryString = params ? '?' + new URLSearchParams(params as any).toString() : '';
        return callApi(`/users${queryString}`);
      },
      get: (userId: string) => callApi(`/users/${userId}`),
      update: (userId: string, data: any) =>
        callApi(`/users/${userId}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        }),
      getSessions: (userId: string) => callApi(`/users/${userId}/sessions`),
    },
    admin: {
      getDashboard: () => callApi('/admin/dashboard'),
      getUsers: (params?: { limit?: number; offset?: number; search?: string }) => {
        const query = new URLSearchParams();
        if (params?.limit) query.append('limit', params.limit.toString());
        if (params?.offset) query.append('offset', params.offset.toString());
        if (params?.search) query.append('search', params.search);
        return callApi(`/admin/users?${query.toString()}`);
      },
      getUserDetails: (userId: string) => callApi(`/admin/users/${userId}`),
      banUser: (userId: string, data: { reason: string; duration_days?: number }) =>
        callApi(`/admin/users/${userId}/ban`, {
          method: 'POST',
          body: JSON.stringify(data),
        }),
      unbanUser: (userId: string) =>
        callApi(`/admin/users/${userId}/unban`, {
          method: 'POST',
        }),
      deleteUser: (userId: string, data: { reason: string }) =>
        callApi(`/admin/users/${userId}`, {
          method: 'DELETE',
          body: JSON.stringify(data),
        }),
      getAuditLogs: (params?: { limit?: number; offset?: number; user_id?: string }) => {
        const query = new URLSearchParams();
        if (params?.limit) query.append('limit', params.limit.toString());
        if (params?.offset) query.append('offset', params.offset.toString());
        if (params?.user_id) query.append('user_id', params.user_id);
        return callApi(`/admin/audit-logs?${query.toString()}`);
      },
      getAnalytics: (timeframe: string = '24h') =>
        callApi(`/admin/analytics?timeframe=${timeframe}`),
      getSecurityEvents: () => callApi('/admin/security-events'),
    },
  };
}

export default useApi;