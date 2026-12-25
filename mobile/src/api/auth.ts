import { apiRequest } from './client';
import type { AuthResponse, UserProfile } from '../types/models';

export function register(payload: {
  email: string;
  password: string;
  fullName: string;
  timezone?: string;
}) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function login(email: string, password: string) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logout(refreshToken: string) {
  return apiRequest<{ message: string }>('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

export function getProfile() {
  return apiRequest<UserProfile>('/users/me');
}
