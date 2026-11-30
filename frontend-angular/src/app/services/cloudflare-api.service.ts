import { Injectable } from '@angular/core';

const authTokenKey = 'moedax_cloudflare_token';

interface ApiOptions {
  method?: string;
  body?: unknown;
}

export class CloudflareApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'CloudflareApiError';
  }
}

@Injectable({ providedIn: 'root' })
export class CloudflareApiService {
  async request<T>(path: string, options: ApiOptions = {}): Promise<T> {
    const headers: Record<string, string> = {};
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';

    const response = await fetch(path, {
      method: options.method || 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new Error('A API Cloudflare retornou uma resposta inválida.');
    }

    if (!response.ok) {
      const message = typeof payload === 'object' && payload !== null && 'error' in payload
        ? String(payload.error)
        : `A API Cloudflare respondeu com erro ${response.status}.`;
      throw new CloudflareApiError(message, response.status);
    }

    return payload as T;
  }

  getToken(): string | null {
    return localStorage.getItem(authTokenKey);
  }

  saveToken(token: string): void {
    if (!token) throw new Error('A API Cloudflare não retornou um token de sessão válido.');
    localStorage.setItem(authTokenKey, token);
  }

  clearToken(): void {
    localStorage.removeItem(authTokenKey);
  }
}
