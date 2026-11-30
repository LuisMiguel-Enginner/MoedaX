const authTokenKey = 'moedax_cloudflare_token';
let apiBaseUrlPromise;

async function getApiBaseUrl() {
  if (!apiBaseUrlPromise) {
    apiBaseUrlPromise = (async () => {
      const configUrl = new URL('../cloudflare-config.json', import.meta.url);
      const response = await fetch(configUrl);
      if (!response.ok) {
        throw new Error('Não foi possível carregar a configuração da API Cloudflare.');
      }

      const config = await response.json();
      if (typeof config.apiBaseUrl !== 'string' || !config.apiBaseUrl.trim()) {
        throw new Error('cloudflare-config.json precisa definir apiBaseUrl.');
      }

      return config.apiBaseUrl.replace(/\/+$/, '');
    })();
  }
  return apiBaseUrlPromise;
}

export async function requestApi(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = localStorage.getItem(authTokenKey);
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const apiBaseUrl = await getApiBaseUrl();
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('A API Cloudflare retornou uma resposta inválida.');
  }

  if (!response.ok) {
    const error = new Error(payload.error || `A API Cloudflare respondeu com erro ${response.status}.`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export function saveAuthToken(token) {
  if (typeof token !== 'string' || !token) {
    throw new Error('A API Cloudflare não retornou um token de sessão válido.');
  }
  localStorage.setItem(authTokenKey, token);
}

export function getAuthToken() {
  return localStorage.getItem(authTokenKey);
}

export function clearAuthToken() {
  localStorage.removeItem(authTokenKey);
}

export function mapAuthError(error) {
  if (error?.status === 400) return 'Confira os dados informados e tente novamente.';
  if (error?.status === 401) return 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.';
  if (error?.status === 409) return 'Este e-mail já está cadastrado. Faça login ou recupere sua senha.';
  if (error instanceof TypeError || /failed to fetch|networkerror/i.test(error?.message || '')) {
    return 'Não foi possível conectar à API Cloudflare. Confira sua conexão e a URL em cloudflare-config.json.';
  }
  return error?.message || 'Ocorreu um erro ao acessar o serviço Cloudflare. Tente novamente.';
}

export function showMessage(element, type, text) {
  if (!element) return;
  element.hidden = false;
  element.className = `auth-message ${type}`;
  element.textContent = text;
}

export function hideMessage(element) {
  if (!element) return;
  element.hidden = true;
  element.textContent = '';
}
