import { apiRequest } from './client';
import type {
  CreateResourcePayload,
  PageResponse,
  ResourceItem,
} from '../types/models';

export interface ResourceQuery {
  q?: string;
  favorite?: boolean;
  archived?: boolean;
  page?: number;
  size?: number;
}

export function listResources(query: ResourceQuery = {}) {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.favorite !== undefined) params.set('favorite', String(query.favorite));
  if (query.archived !== undefined) params.set('archived', String(query.archived));
  params.set('page', String(query.page ?? 0));
  params.set('size', String(query.size ?? 20));
  return apiRequest<PageResponse<ResourceItem>>(`/resources?${params.toString()}`);
}

export function createResource(payload: CreateResourcePayload) {
  return apiRequest<ResourceItem>('/resources', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function toggleFavorite(id: number) {
  return apiRequest<ResourceItem>(`/resources/${id}/favorite`, {
    method: 'PATCH',
  });
}

export function archiveResource(id: number) {
  return apiRequest<ResourceItem>(`/resources/${id}/archive`, {
    method: 'PATCH',
  });
}

export function deleteResource(id: number) {
  return apiRequest<void>(`/resources/${id}`, {
    method: 'DELETE',
  });
}
