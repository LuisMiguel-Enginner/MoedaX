import { mapAuthError, requestApi, saveAuthToken, showMessage, hideMessage } from './cloudflare-api.js';
import { getCurrentUser } from './session-user.js';

const form = document.querySelector('#loginForm');
const messageEl = document.querySelector('#authMessage');
const submitBtn = document.querySelector('#loginSubmit');
const rememberKey = 'moedax_remember_email';

function restoreRememberedEmail() {
  const saved = localStorage.getItem(rememberKey);
  const emailInput = document.querySelector('#email');
  const rememberCheckbox = document.querySelector('#remember');
  if (saved && emailInput) {
    emailInput.value = saved;
    if (rememberCheckbox) rememberCheckbox.checked = true;
  }
}

async function handleLogin(event) {
  event.preventDefault();
  hideMessage(messageEl);

  const email = document.querySelector('#email').value.trim();
  const password = document.querySelector('#password').value;
  const remember = document.querySelector('#remember')?.checked;

  if (!email || !password) {
    showMessage(messageEl, 'error', 'Preencha e-mail e senha.');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.querySelector('span').textContent = 'Entrando…';

  try {
    const result = await requestApi('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    saveAuthToken(result.token);

    if (remember) localStorage.setItem(rememberKey, email);
    else localStorage.removeItem(rememberKey);

    window.location.href = 'index.html';
  } catch (err) {
    showMessage(messageEl, 'error', mapAuthError(err));
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector('span').textContent = 'Entrar';
  }
}

async function redirectIfLoggedIn() {
  try {
    if (await getCurrentUser()) window.location.href = 'index.html';
  } catch (error) {
    showMessage(messageEl, 'error', mapAuthError(error));
  }
}

form.addEventListener('submit', handleLogin);

restoreRememberedEmail();
window.lucide?.createIcons();
redirectIfLoggedIn();
