import type {
  AuthResponse,
  Category,
  DashboardOverview,
  NotificationItem,
  PageResponse,
  Priority,
  ReminderItem,
  ResourceItem,
  ResourceStatus,
  ResourceType,
  Tag,
  UserProfile,
} from './types';

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1';

const ACCESS_KEY = 'remindly_access';
const REFRESH_KEY = 'remindly_refresh';

let accessToken: string | null = localStorage.getItem(ACCESS_KEY);
let refreshPromise: Promise<boolean> | null = null;

export function setTokens(access: string | null, refresh?: string | null) {
  accessToken = access;
  if (access) localStorage.setItem(ACCESS_KEY, access);
  else localStorage.removeItem(ACCESS_KEY);
  if (refresh !== undefined) {
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
    else localStorage.removeItem(REFRESH_KEY);
  }
}

export function getAccessToken() {
  return accessToken;
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

async function tryRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (res) => {
        if (!res.ok) {
          setTokens(null, null);
          return false;
        }
        const data = (await res.json()) as AuthResponse;
        setTokens(data.accessToken, data.refreshToken);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function req<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 401 && retry && !path.startsWith('/auth/')) {
    const refreshed = await tryRefresh();
    if (refreshed) return req<T>(path, options, false);
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const fieldErrors = data?.errors ? Object.values(data.errors).join(', ') : null;
    throw new Error(fieldErrors || data?.detail || data?.title || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  register: (body: { email: string; password: string; fullName: string }) =>
    req<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    req<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: (refreshToken: string) =>
    req<void>('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) }),
  me: () => req<UserProfile>('/users/me'),
  updateMe: (body: { fullName: string; timezone: string }) =>
    req<UserProfile>('/users/me', { method: 'PUT', body: JSON.stringify(body) }),

  overview: () => req<DashboardOverview>('/dashboard/overview'),

  listResources: (params: {
    q?: string;
    favorite?: boolean;
    archived?: boolean;
    deleted?: boolean;
    categoryId?: number;
  }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.favorite !== undefined) sp.set('favorite', String(params.favorite));
    if (params.archived !== undefined) sp.set('archived', String(params.archived));
    if (params.deleted !== undefined) sp.set('deleted', String(params.deleted));
    if (params.categoryId !== undefined) sp.set('categoryId', String(params.categoryId));
    sp.set('size', '50');
    return req<PageResponse<ResourceItem>>(`/resources?${sp.toString()}`);
  },
  createResource: (body: {
    title: string;
    url?: string;
    type?: ResourceType;
    priority?: Priority;
    status?: ResourceStatus;
    categoryId?: number;
    notes?: string;
    deadline?: string;
  }) => req<ResourceItem>('/resources', { method: 'POST', body: JSON.stringify(body) }),
  updateResource: (
    id: number,
    body: {
      title: string;
      url?: string;
      type?: ResourceType;
      priority?: Priority;
      status?: ResourceStatus;
      categoryId?: number;
      notes?: string;
      deadline?: string;
    }
  ) => req<ResourceItem>(`/resources/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  updateStatus: (id: number, status: ResourceStatus) =>
    req<ResourceItem>(`/resources/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  toggleFavorite: (id: number) =>
    req<ResourceItem>(`/resources/${id}/favorite`, { method: 'PATCH' }),
  archiveResource: (id: number) =>
    req<ResourceItem>(`/resources/${id}/archive`, { method: 'PATCH' }),
  restoreResource: (id: number) =>
    req<ResourceItem>(`/resources/${id}/restore`, { method: 'POST' }),
  deleteResource: (id: number) =>
    req<void>(`/resources/${id}`, { method: 'DELETE' }),

  listCategories: () => req<Category[]>('/categories'),
  createCategory: (name: string, color?: string) =>
    req<Category>('/categories', { method: 'POST', body: JSON.stringify({ name, color }) }),
  deleteCategory: (id: number) => req<void>(`/categories/${id}`, { method: 'DELETE' }),

  listTags: () => req<Tag[]>('/tags'),
  createTag: (name: string) =>
    req<Tag>('/tags', { method: 'POST', body: JSON.stringify({ name }) }),
  deleteTag: (id: number) => req<void>(`/tags/${id}`, { method: 'DELETE' }),

  listReminders: (scope: 'all' | 'upcoming' | 'overdue' = 'all') =>
    req<ReminderItem[]>(scope === 'all' ? '/reminders' : `/reminders/${scope}`),
  createReminder: (body: {
    resourceId?: number;
    title: string;
    description?: string;
    remindAt: string;
  }) => req<ReminderItem>('/reminders', { method: 'POST', body: JSON.stringify(body) }),
  completeReminder: (id: number) =>
    req<ReminderItem>(`/reminders/${id}/complete`, { method: 'PATCH' }),
  snoozeReminder: (id: number, until: string) =>
    req<ReminderItem>(`/reminders/${id}/snooze`, { method: 'PATCH', body: JSON.stringify({ until }) }),
  cancelReminder: (id: number) =>
    req<ReminderItem>(`/reminders/${id}/cancel`, { method: 'PATCH' }),
  deleteReminder: (id: number) => req<void>(`/reminders/${id}`, { method: 'DELETE' }),

  listNotifications: () => req<PageResponse<NotificationItem>>('/notifications?size=25'),
  markRead: (id: number) => req<NotificationItem>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => req<{ updated: number }>('/notifications/read-all', { method: 'PATCH' }),
  deleteNotification: (id: number) => req<void>(`/notifications/${id}`, { method: 'DELETE' }),
};
