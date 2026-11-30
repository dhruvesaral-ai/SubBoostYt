import { Platform } from 'react-native';

// Use a reachable HTTPS origin for device testing and production.
export const apiOrigin =
  Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
export const googleWebClientId: string = '';
export const googleIosClientId: string = '';

export type Session = {
  user: { id: string; email: string | null; displayName: string | null };
  token: string;
};

export type YouTubeConnection = {
  id: string;
  channelId: string;
  channelTitle: string;
};

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function apiRequest<T>(
  path: string,
  {
    method = 'GET',
    token,
    body,
  }: { method?: string; token?: string; body?: object } = {},
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(apiOrigin + '/api' + path, {
      method,
      headers: {
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    if (!response.ok) {
      const details = await response.json().catch(() => null);
      throw new ApiError(
        response.status,
        details?.error ?? 'The request could not be completed.',
      );
    }
    return response.status === 204 ? (undefined as T) : await response.json();
  } finally {
    clearTimeout(timer);
  }
}
