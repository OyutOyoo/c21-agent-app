const TOKEN_KEY = 'c21_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && getToken()) {
    setToken(null);
    window.location.href = '/login';
  }
  if (!res.ok) throw new Error([data.error, ...(data.details || [])].filter(Boolean).join(': ') || 'Алдаа гарлаа');
  return data;
}

export const fmtMoney = (n, cur = 'MNT') =>
  n == null ? '' : `${Number(n).toLocaleString('mn-MN')} ${cur === 'MNT' ? '₮' : cur}`;
export const fmtDate = (d) => (d ? new Date(d).toLocaleString('mn-MN', { dateStyle: 'medium', timeStyle: 'short' }) : '');
