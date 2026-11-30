import { inject, Injectable } from '@angular/core';
import { CloudflareApiError, CloudflareApiService } from './cloudflare-api.service';

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  firstName: string;
  initials: string;
  accountLabel: string;
}

interface ApiUser {
  id: string | number;
  email: string;
  full_name: string;
  fullName?: string;
  firstName?: string;
  role?: string;
  accountType?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(CloudflareApiService);

  async getCurrentUser(): Promise<CurrentUser> {
    if (!this.api.getToken()) return this.demoUser();

    try {
      const { user } = await this.api.request<{ user: ApiUser }>('/api/auth/me');
      const fullName = String(user.full_name || user.fullName || user.email || 'Usuário').trim();
      const accountType = user.accountType || user.role || 'investidor';
      return this.toUser(
        String(user.id),
        user.email || '',
        fullName,
        accountType === 'administrador' ? 'Administrador' : 'Conta pessoal',
      );
    } catch (error) {
      if (error instanceof CloudflareApiError && error.status === 401) this.api.clearToken();
      console.warn('Não foi possível consultar a sessão Cloudflare; usando o perfil demo local.', error);
      return this.demoUser();
    }
  }

  async hasSession(): Promise<boolean> {
    if (!this.api.getToken()) return false;
    try {
      await this.api.request('/api/auth/me');
      return true;
    } catch (error) {
      if (error instanceof CloudflareApiError && error.status === 401) {
        this.api.clearToken();
        return false;
      }
      throw error;
    }
  }

  async signIn(email: string, password: string): Promise<void> {
    const result = await this.api.request<{ token: string }>('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    this.api.saveToken(result.token);
  }

  async signUp(fullName: string, email: string, password: string, accountType: string): Promise<void> {
    await this.api.request('/api/auth/register', {
      method: 'POST',
      body: { full_name: fullName, email, password, role: accountType },
    });
  }

  async signOut(): Promise<void> {
    this.api.clearToken();
    localStorage.removeItem('moedax_demo_name');
    localStorage.removeItem('moedax_demo_email');
  }

  mapError(error: unknown): string {
    const message = error instanceof Error ? error.message : String(error ?? '');
    if (error instanceof CloudflareApiError && error.status === 409) return 'Este e-mail já está cadastrado. Faça login ou recupere sua senha.';
    if (error instanceof CloudflareApiError && error.status === 401) return 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.';
    if (error instanceof CloudflareApiError && error.status === 400) return 'Confira os dados informados e tente novamente.';
    if (error instanceof TypeError || /failed to fetch|fetch failed|networkerror/i.test(message)) {
      return 'Não foi possível conectar à API Cloudflare. Confira sua conexão e proxy.conf.json.';
    }
    return message || 'Ocorreu um erro. Tente novamente.';
  }

  private demoUser(): CurrentUser {
    const fullName = (localStorage.getItem('moedax_demo_name') || 'Usuário Demo').trim() || 'Usuário Demo';
    return this.toUser(
      'demo-user-1',
      localStorage.getItem('moedax_demo_email') || 'demo@moedax.test',
      fullName,
      'Conta pessoal',
    );
  }

  private toUser(id: string, email: string, fullName: string, accountLabel: string): CurrentUser {
    const parts = fullName.split(/\s+/).filter(Boolean);
    const initials = parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : (parts[0] || 'MX').slice(0, 2).toUpperCase();
    return { id, email, fullName, firstName: parts[0] || 'Usuário', initials, accountLabel };
  }
}
