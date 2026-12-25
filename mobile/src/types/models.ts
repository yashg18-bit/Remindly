export type ResourceType =
  | 'LINK'
  | 'ARTICLE'
  | 'VIDEO'
  | 'COURSE'
  | 'INTERNSHIP'
  | 'SCHOLARSHIP'
  | 'JOB'
  | 'EVENT'
  | 'DOCUMENT';

export type ResourceStatus =
  | 'SAVED'
  | 'IN_PROGRESS'
  | 'APPLIED'
  | 'COMPLETED'
  | 'EXPIRED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  timezone: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface ResourceItem {
  id: number;
  categoryId: number | null;
  title: string;
  description: string | null;
  url: string | null;
  type: ResourceType;
  status: ResourceStatus;
  priority: Priority;
  notes: string | null;
  deadline: string | null;
  favorite: boolean;
  archived: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface CreateResourcePayload {
  title: string;
  description?: string;
  url?: string;
  type?: ResourceType;
  priority?: Priority;
  notes?: string;
  deadline?: string;
}
