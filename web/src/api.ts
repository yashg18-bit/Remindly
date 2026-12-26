import type {
  AuthResponse,
  Category,
  PageResponse,
  Priority,
  ResourceItem,
  ResourceStatus,
  ResourceType,
  Tag,
  UserProfile,
} from './types';

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1';

let accessToken: string | null = localStorage.getItem('remindly_access');

export function setToken(token: string | null) {
  accessToken = token;
  if (token) localStorage.setItem('remindly_access', token);
  else localStorage.removeItem('remindly_access');
}

export function getToken() {
  return accessToken;
}

async function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.detail || data?.title || `Request failed (${res.status})`);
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

  listResources: (params: { q?: string; favorite?: boolean; archived?: boolean }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.favorite !== undefined) sp.set('favorite', String(params.favorite));
    if (params.archived !== undefined) sp.set('archived', String(params.archived));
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
  toggleFavorite: (id: number) =>
    req<ResourceItem>(`/resources/${id}/favorite`, { method: 'PATCH' }),
  archiveResource: (id: number) =>
    req<ResourceItem>(`/resources/${id}/archive`, { method: 'PATCH' }),
  restoreResource: (id: number) =>
    req<ResourceItem>(`/resources/${id}/restore`, { method: 'POST' }),
  deleteResource: (id: number) =>
    req<void>(`/resources/${id}`, { method: 'DELETE' }),

  listCategories: () => req<Category[]>('/categories'),
  createCategory: (name: string) =>
    req<Category>('/categories', { method: 'POST', body: JSON.stringify({ name }) }),

  listTags: () => req<Tag[]>('/tags'),
  createTag: (name: string) =>
    req<Tag>('/tags', { method: 'POST', body: JSON.stringify({ name }) }),
};
