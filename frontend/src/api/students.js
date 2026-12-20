const BASE = '/api/students';

async function request(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new Error(msg || `Permintaan gagal (${res.status})`);
  }
  return body.data;
}

export const getStudents = () => request(BASE);
export const getStats = () => request(`${BASE}/stats`);
export const createStudent = (data) =>
  request(BASE, { method: 'POST', body: JSON.stringify(data) });
export const updateStudent = (id, data) =>
  request(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deleteStudent = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
