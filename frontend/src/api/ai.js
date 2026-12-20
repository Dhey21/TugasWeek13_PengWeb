const TOKEN_KEY = 'tugas13_ai_token';

export function getStoredToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // abaikan jika storage tidak tersedia
  }
}

async function authRequest(url, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(url, { ...options, headers });
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = Array.isArray(body.message)
      ? body.message.join(', ')
      : body.message;
    const err = new Error(msg || `Permintaan gagal (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return body;
}

export async function loginAi(username, password) {
  const body = await authRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setStoredToken(body.data.accessToken);
  return body.data;
}

export async function checkAiSession() {
  const body = await authRequest('/api/auth/me');
  return body.data;
}

export function logoutAi() {
  setStoredToken('');
}

export async function parseStudentWithAi(text) {
  const body = await authRequest('/api/ai/parse-student', {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
  return { message: body.message, data: body.data };
}
