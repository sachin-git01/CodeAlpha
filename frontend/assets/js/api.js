const API_BASE = (() => {
  const override = window.CONNECTSPHERE_API_BASE || localStorage.getItem('cs_api_base');
  if (override) return override.replace(/\/$/, '');

  const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const isSeparateFrontendServer = isLocalHost && window.location.port && window.location.port !== '5000';

  if (window.location.protocol === 'file:' || isSeparateFrontendServer) {
    return 'http://localhost:5000/api';
  }

  return `${window.location.origin}/api`;
})();

const state = {
  user: JSON.parse(localStorage.getItem('cs_user') || 'null'),
  token: localStorage.getItem('cs_token')
};

const saveSession = (user) => {
  state.user = user;
  state.token = user.token;
  localStorage.setItem('cs_user', JSON.stringify(user));
  localStorage.setItem('cs_token', user.token);
};

const clearSession = ({ confirmLogout = true } = {}) => {
  if (confirmLogout && !confirm('Are you sure you want to logout?')) return;
  state.user = null;
  state.token = null;
  localStorage.removeItem('cs_user');
  localStorage.removeItem('cs_token');
  window.location.href = 'login.html';
};

const api = async (path, options = {}) => {
  const headers = options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;

  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers: { ...headers, ...options.headers } });
  } catch (error) {
    throw new Error(
      `Cannot reach ConnectSphere API at ${API_BASE}. Start MongoDB first, then run "npm.cmd run dev" from the backend folder.`
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
};

const requireAuth = () => {
  if (!state.token) window.location.href = 'login.html';
};

const API_ORIGIN = API_BASE.replace(/\/api$/, '');

const assetUrl = (value = '') => {
  if (!value) return '';
  if (/^(https?:|data:|blob:|assets\/)/.test(value)) return value;
  if (value.startsWith('/')) return `${API_ORIGIN}${value}`;
  return value;
};

const avatar = (user = {}) =>
  assetUrl(user.profileImage) || `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(user.name || 'CS')}`;
const cover = (user = {}) => assetUrl(user.coverImage) || 'assets/images/cover-gradient.svg';
const fmtDate = (date) => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date));
const timeAgo = (date) => new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(
  Math.ceil((new Date(date).getTime() - Date.now()) / 86400000),
  'day'
);

const toast = (message, type = 'success') => {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
};

const setTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('cs_theme', theme);
};

setTheme(localStorage.getItem('cs_theme') || 'dark');
