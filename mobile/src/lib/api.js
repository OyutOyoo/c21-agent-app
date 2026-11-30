import * as SecureStore from 'expo-secure-store';

// Set EXPO_PUBLIC_API_URL in mobile/.env, e.g. http://192.168.1.5:4000 (your computer's Wi-Fi IP).
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');

const TOKEN_KEY = 'c21_token';
let token = null;
let onUnauthorized = () => {};

export async function loadToken() {
  token = await SecureStore.getItemAsync(TOKEN_KEY);
  return token;
}
export async function saveToken(t) {
  token = t;
  if (t) await SecureStore.setItemAsync(TOKEN_KEY, t);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
}
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

export async function api(path, { method = 'GET', body } = {}) {
  let res;
  // Without a timeout, a request blocked by a firewall can hang for minutes with a spinner.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new Error(
      `Сервертэй холбогдож чадсангүй (${API_URL}). Сервер асаалттай, утас компьютер нэг Wi-Fi-д байгаа, Windows Firewall 4000 портыг зөвшөөрсөн эсэхийг шалгана уу.`
    );
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    await saveToken(null);
    onUnauthorized();
  }
  if (!res.ok) throw new Error([data.error, ...(data.details || [])].filter(Boolean).join(': ') || 'Алдаа гарлаа');
  return data;
}

export const fmtMoney = (n) => (n == null ? '' : `${Math.round(Number(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ₮`);
export const fmtDate = (d) => {
  if (!d) return '';
  const x = new Date(d);
  const p = (n) => String(n).padStart(2, '0');
  return `${x.getFullYear()}.${p(x.getMonth() + 1)}.${p(x.getDate())} ${p(x.getHours())}:${p(x.getMinutes())}`;
};
