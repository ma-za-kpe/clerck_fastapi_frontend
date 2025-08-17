import { auth } from '@clerk/nextjs/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

interface ApiRequestOptions extends RequestInit {
  token?: string;
}

export async function apiRequest(
  endpoint: string,
  options: ApiRequestOptions = {}
) {
  const { token, ...fetchOptions } = options;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Add authentication token if available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      detail: 'An error occurred',
    }));
    throw new Error(error.detail || `API Error: ${response.statusText}`);
  }

  return response.json();
}

// Server-side API request with automatic token
export async function authenticatedApiRequest(
  endpoint: string,
  options: Omit<ApiRequestOptions, 'token'> = {}
) {
  const { getToken } = auth();
  const token = await getToken();

  if (!token) {
    throw new Error('Not authenticated');
  }

  return apiRequest(endpoint, { ...options, token });
}

// Client-side API hooks
export const api = {
  // Auth endpoints - Updated to match FastAPI backend
  auth: {
    // Sign in with Clerk token (backend validates and returns user info)
    signIn: async (clerkToken: string) => {
      return apiRequest('/auth/signin', {
        method: 'POST',
        body: JSON.stringify({ clerk_token: clerkToken }),
      });
    },

    // Validate a Clerk token
    validateToken: async (token: string) => {
      return apiRequest('/auth/validate-token', {
        method: 'POST',
        body: JSON.stringify({ token }),
      });
    },

    // Get current user info
    me: async (token: string) => {
      return apiRequest('/auth/me', {
        method: 'GET',
        token,
      });
    },

    // Sign out
    signOut: async (token: string) => {
      return apiRequest('/auth/signout', {
        method: 'POST',
        token,
      });
    },

    // Sign up new user
    signUp: async (data: {
      email: string;
      password: string;
      first_name?: string;
      last_name?: string;
      username?: string;
      phone_number?: string;
    }) => {
      return apiRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    checkPasswordStrength: async (password: string, email?: string, username?: string) => {
      return apiRequest('/auth/password/check-strength', {
        method: 'POST',
        body: JSON.stringify({ password, email, username }),
      });
    },

    requestPasswordReset: async (email: string) => {
      return apiRequest('/auth/password-reset', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    },

    // Refresh token
    refreshToken: async (refreshToken: string) => {
      return apiRequest('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    },
  },

  // MFA endpoints
  mfa: {
    setup: async (token: string, mfaType: 'totp' | 'sms' | 'email') => {
      return apiRequest(`/auth/mfa/setup?mfa_type=${mfaType}`, {
        method: 'POST',
        token,
      });
    },

    verify: async (token: string, code: string, mfaType: string) => {
      return apiRequest('/auth/mfa/verify', {
        method: 'POST',
        body: JSON.stringify({ code, mfa_type: mfaType }),
        token,
      });
    },
  },

  // User endpoints
  users: {
    list: async (token: string, params?: { 
      limit?: number; 
      offset?: number; 
      email?: string;
      username?: string;
      phone?: string;
    }) => {
      const queryString = params ? new URLSearchParams(params as any).toString() : '';
      return apiRequest(`/users${queryString ? `?${queryString}` : ''}`, {
        method: 'GET',
        token,
      });
    },

    get: async (token: string, userId: string) => {
      return apiRequest(`/users/${userId}`, {
        method: 'GET',
        token,
      });
    },

    update: async (token: string, userId: string, data: any) => {
      return apiRequest(`/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
        token,
      });
    },

    delete: async (token: string, userId: string) => {
      return apiRequest(`/users/${userId}`, {
        method: 'DELETE',
        token,
      });
    },

    updateMetadata: async (token: string, userId: string, metadata: any) => {
      return apiRequest(`/users/${userId}/metadata`, {
        method: 'PATCH',
        body: JSON.stringify(metadata),
        token,
      });
    },

    getSessions: async (token: string, userId: string) => {
      return apiRequest(`/users/${userId}/sessions`, {
        method: 'GET',
        token,
      });
    },

    // Avatar management
    uploadAvatar: async (token: string, userId: string, file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`${API_BASE_URL}/users/${userId}/upload-avatar`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to upload avatar');
      }

      return response.json();
    },

    getAvatar: async (token: string, userId: string) => {
      return apiRequest(`/users/${userId}/avatar`, {
        method: 'GET',
        token,
      });
    },

    removeAvatar: async (token: string, userId: string) => {
      return apiRequest(`/users/${userId}/avatar`, {
        method: 'DELETE',
        token,
      });
    },
  },

  // Organizations endpoints
  organizations: {
    list: async (token: string, params?: { limit?: number; offset?: number }) => {
      const queryString = params ? new URLSearchParams(params as any).toString() : '';
      return apiRequest(`/organizations${queryString ? `?${queryString}` : ''}`, {
        method: 'GET',
        token,
      });
    },

    create: async (token: string, data: { 
      name: string; 
      slug?: string;
      description?: string;
    }) => {
      return apiRequest('/organizations', {
        method: 'POST',
        body: JSON.stringify(data),
        token,
      });
    },

    get: async (token: string, orgId: string) => {
      return apiRequest(`/organizations/${orgId}`, {
        method: 'GET',
        token,
      });
    },

    update: async (token: string, orgId: string, data: any) => {
      return apiRequest(`/organizations/${orgId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
        token,
      });
    },

    delete: async (token: string, orgId: string) => {
      return apiRequest(`/organizations/${orgId}`, {
        method: 'DELETE',
        token,
      });
    },

    // Organization members
    listMembers: async (token: string, orgId: string, params?: { limit?: number; offset?: number }) => {
      const queryString = params ? new URLSearchParams(params as any).toString() : '';
      return apiRequest(`/organizations/${orgId}/members${queryString ? `?${queryString}` : ''}`, {
        method: 'GET',
        token,
      });
    },

    addMember: async (token: string, orgId: string, userId: string, role: string = 'member') => {
      return apiRequest(`/organizations/${orgId}/members`, {
        method: 'POST',
        body: JSON.stringify({ user_id: userId, role }),
        token,
      });
    },

    removeMember: async (token: string, orgId: string, userId: string) => {
      return apiRequest(`/organizations/${orgId}/members/${userId}`, {
        method: 'DELETE',
        token,
      });
    },

    updateMemberRole: async (token: string, orgId: string, userId: string, role: string) => {
      return apiRequest(`/organizations/${orgId}/members/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
        token,
      });
    },

    // Invitations
    createInvitation: async (token: string, orgId: string, email: string, role: string = 'member') => {
      return apiRequest(`/organizations/${orgId}/invitations`, {
        method: 'POST',
        body: JSON.stringify({ email, role }),
        token,
      });
    },

    listInvitations: async (token: string, orgId: string, status?: string) => {
      const queryString = status ? `?status=${status}` : '';
      return apiRequest(`/organizations/${orgId}/invitations${queryString}`, {
        method: 'GET',
        token,
      });
    },

    revokeInvitation: async (token: string, orgId: string, invitationId: string) => {
      return apiRequest(`/organizations/${orgId}/invitations/${invitationId}`, {
        method: 'DELETE',
        token,
      });
    },
  },

  // Sessions endpoints
  sessions: {
    list: async (token: string) => {
      return apiRequest('/sessions', {
        method: 'GET',
        token,
      });
    },

    get: async (token: string, sessionId: string) => {
      return apiRequest(`/sessions/${sessionId}`, {
        method: 'GET',
        token,
      });
    },

    revoke: async (token: string, sessionId: string) => {
      return apiRequest(`/sessions/${sessionId}`, {
        method: 'DELETE',
        token,
      });
    },

    revokeAll: async (token: string) => {
      return apiRequest('/sessions/revoke-all', {
        method: 'POST',
        token,
      });
    },
  },

  // Activity endpoints
  activity: {
    getUserActivity: async (token: string, userId: string, params?: { 
      limit?: number; 
      offset?: number;
      start_date?: string;
      end_date?: string;
    }) => {
      const queryString = params ? new URLSearchParams(params as any).toString() : '';
      return apiRequest(`/activity/user/${userId}${queryString ? `?${queryString}` : ''}`, {
        method: 'GET',
        token,
      });
    },

    getOrgActivity: async (token: string, orgId: string, params?: any) => {
      const queryString = params ? new URLSearchParams(params).toString() : '';
      return apiRequest(`/activity/organization/${orgId}${queryString ? `?${queryString}` : ''}`, {
        method: 'GET',
        token,
      });
    },

    getRecentActivity: async (token: string, limit: number = 10) => {
      return apiRequest(`/activity/recent?limit=${limit}`, {
        method: 'GET',
        token,
      });
    },
  },

  // Audit logs
  audit: {
    getLogs: async (token: string, params?: { 
      page?: number; 
      limit?: number;
      user_id?: string;
      action?: string;
      start_date?: string;
      end_date?: string;
    }) => {
      const queryString = params ? new URLSearchParams(params as any).toString() : '';
      return apiRequest(`/audit/logs${queryString ? `?${queryString}` : ''}`, {
        method: 'GET',
        token,
      });
    },

    getLogDetails: async (token: string, logId: string) => {
      return apiRequest(`/audit/logs/${logId}`, {
        method: 'GET',
        token,
      });
    },
  },

  // Analytics
  analytics: {
    getUserStats: async (token: string, userId: string) => {
      return apiRequest(`/analytics/users/${userId}/stats`, {
        method: 'GET',
        token,
      });
    },

    getOrgStats: async (token: string, orgId: string) => {
      return apiRequest(`/analytics/organizations/${orgId}/stats`, {
        method: 'GET',
        token,
      });
    },

    getSystemStats: async (token: string) => {
      return apiRequest('/analytics/system/stats', {
        method: 'GET',
        token,
      });
    },
  },

  // Webhooks
  webhooks: {
    list: async (token: string) => {
      return apiRequest('/webhooks', {
        method: 'GET',
        token,
      });
    },

    create: async (token: string, data: {
      url: string;
      events: string[];
      active?: boolean;
    }) => {
      return apiRequest('/webhooks', {
        method: 'POST',
        body: JSON.stringify(data),
        token,
      });
    },

    update: async (token: string, webhookId: string, data: any) => {
      return apiRequest(`/webhooks/${webhookId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
        token,
      });
    },

    delete: async (token: string, webhookId: string) => {
      return apiRequest(`/webhooks/${webhookId}`, {
        method: 'DELETE',
        token,
      });
    },

    test: async (token: string, webhookId: string) => {
      return apiRequest(`/webhooks/${webhookId}/test`, {
        method: 'POST',
        token,
      });
    },
  },

  // RBAC
  rbac: {
    listRoles: async (token: string) => {
      return apiRequest('/rbac/roles', {
        method: 'GET',
        token,
      });
    },

    createRole: async (token: string, data: {
      name: string;
      permissions: string[];
      description?: string;
    }) => {
      return apiRequest('/rbac/roles', {
        method: 'POST',
        body: JSON.stringify(data),
        token,
      });
    },

    updateRole: async (token: string, roleId: string, data: any) => {
      return apiRequest(`/rbac/roles/${roleId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
        token,
      });
    },

    deleteRole: async (token: string, roleId: string) => {
      return apiRequest(`/rbac/roles/${roleId}`, {
        method: 'DELETE',
        token,
      });
    },

    listPermissions: async (token: string) => {
      return apiRequest('/rbac/permissions', {
        method: 'GET',
        token,
      });
    },

    getUserPermissions: async (token: string, userId: string) => {
      return apiRequest(`/rbac/users/${userId}/permissions`, {
        method: 'GET',
        token,
      });
    },
  },
};

export default api;