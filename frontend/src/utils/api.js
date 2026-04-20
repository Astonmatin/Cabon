const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001/api').replace(/\/$/, '');

async function request(path, options = {}, auth = true) {
  const headers = new Headers(options.headers || {});
  headers.set('Content-Type', 'application/json');

  if (auth) {
    const token = localStorage.getItem('carbon_token');
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const json = await response.json().catch(() => null);

  if (response.status === 401) {
    localStorage.removeItem('carbon_token');
    localStorage.removeItem('carbon_user');
  }

  if (!response.ok || !json?.success) {
    throw new Error(json?.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ');
  }

  return json.data;
}

export const api = {
  get(path, auth = true) {
    return request(path, { method: 'GET' }, auth);
  },
  post(path, body, auth = true) {
    return request(path, { method: 'POST', body: JSON.stringify(body) }, auth);
  },
  patch(path, body, auth = true) {
    return request(path, { method: 'PATCH', body: JSON.stringify(body) }, auth);
  },
};
