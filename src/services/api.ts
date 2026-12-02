import type { AuthUser, Child, Followup, Store, Triage } from '../types/index.ts';

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(path, {
    ...options,
    headers,
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string'
        ? payload.error
        : 'Não foi possível concluir a solicitação.';
    throw new Error(message);
  }

  return payload as T;
}

export const api = {
  getAuthStatus: () => request<{ hasUsers: boolean }>('/api/auth/status'),

  bootstrap: (data: { name: string; email: string; password: string; unit: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  register: (data: { name: string; email: string; password: string; unit: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  logout: (token: string) =>
    request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, token),

  changePassword: (
    token: string,
    data: { currentPassword: string; newPassword: string },
  ) =>
    request<{ ok: boolean }>(
      '/api/auth/change-password',
      { method: 'POST', body: JSON.stringify(data) },
      token,
    ),

  getStore: (token: string) => request<Store>('/api/store', {}, token),

  createChild: (token: string, child: Omit<Child, 'id'>) =>
    request<{ child: Child }>(
      '/api/children',
      { method: 'POST', body: JSON.stringify(child) },
      token,
    ),

  updateChild: (token: string, id: string, child: Omit<Child, 'id'>) =>
    request<{ child: Child }>(
      `/api/children/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(child) },
      token,
    ),

  createTriage: (
    token: string,
    triage: {
      childId: string;
      date: string;
      weight: number;
      height: number;
      nutrition: string;
      social: string;
      notes: string;
    },
  ) =>
    request<{ triage: Triage }>(
      '/api/triages',
      { method: 'POST', body: JSON.stringify(triage) },
      token,
    ),

  createFollowup: (
    token: string,
    followup: {
      childId: string;
      triageId?: string;
      date: string;
      type: string;
      notes: string;
      nextDate: string;
      status: string;
    },
  ) =>
    request<{ followup: Followup }>(
      '/api/followups',
      { method: 'POST', body: JSON.stringify(followup) },
      token,
    ),
};
