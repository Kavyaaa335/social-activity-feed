import { api, setToken, getToken } from './api.js';

const CURRENT_USER_KEY = 'currentUser';

export function setCurrentUser(user) {
  if (!user) {
    localStorage.removeItem(CURRENT_USER_KEY);
  } else {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  }
}

export function getCurrentUser() {
  const raw = localStorage.getItem(CURRENT_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function signup(name, email, password) {
  const data = await api.post('/auth/signup', { name, email, password });
  setToken(data.token);
  setCurrentUser(data.user);
  return data.user;
}

export async function login(email, password) {
  const data = await api.post('/auth/login', { email, password });
  setToken(data.token);
  setCurrentUser(data.user);
  return data.user;
}

export function logout() {
  setToken(null);
  setCurrentUser(null);
}

export function isLoggedIn() {
  return !!getToken();
}
