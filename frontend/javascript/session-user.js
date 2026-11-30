import { requestApi, clearAuthToken, getAuthToken } from './cloudflare-api.js';

function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'MX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function accountLabel(type) {
  return type === 'administrador' ? 'Administrador' : 'Conta pessoal';
}

function getDemoUser() {
  const fallbackName = 'Usuário Demo';
  const name = (localStorage.getItem('moedax_demo_name') || fallbackName).trim() || fallbackName;
  return {
    id: 'demo-user-1',
    email: localStorage.getItem('moedax_demo_email') || 'demo@moedax.test',
    fullName: name,
    firstName: name.split(/\s+/)[0],
    initials: getInitials(name),
    accountType: 'investidor',
    accountLabel: 'Conta pessoal',
  };
}

export async function getCurrentUser() {
  if (!getAuthToken()) {
    return localStorage.getItem('moedax_demo_mode') === '1' ? getDemoUser() : null;
  }

  try {
    const { user } = await requestApi('/api/auth/me');
    const fullName = String(user.full_name || user.fullName || user.email || 'Usuário').trim();
    const accountType = user.accountType || user.role || 'investidor';
    return {
      id: String(user.id),
      email: user.email || '',
      fullName,
      firstName: user.firstName || fullName.split(/\s+/)[0],
      initials: getInitials(fullName),
      accountType,
      accountLabel: accountLabel(accountType),
    };
  } catch (error) {
    if (error.status === 401) {
      clearAuthToken();
      return null;
    }
    throw error;
  }
}

export async function signOut() {
  clearAuthToken();
  localStorage.removeItem('moedax_demo_name');
  localStorage.removeItem('moedax_demo_email');
  window.location.replace('login.html');
}
