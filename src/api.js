import axios from 'axios';

// One configured "messenger" used by every page to talk to the Laravel API.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  withCredentials: true,   // send the login cookie with every request
  withXSRFToken: true,     // copy the XSRF-TOKEN cookie into the X-XSRF-TOKEN header (CSRF protection)
  headers: { Accept: 'application/json' },
});

// Laravel needs a CSRF cookie before any POST to /login or /register.
export function getCsrfCookie() {
  return api.get('/sanctum/csrf-cookie');
}

// Turns any API error into a short readable message.
export function errorMessage(err) {
  const data = err?.response?.data;
  if (data?.errors) return Object.values(data.errors).flat().join(' ');
  if (data?.message) return data.message;
  if (err?.response?.status === 419) return 'Session expired. Reload the page and try again.';
  if (!err?.response) return 'Cannot reach the server. Is the API running?';
  return 'Something went wrong. Please try again.';
}

export function formatPrice(n) {
  return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA';
}
