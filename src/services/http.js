// Cliente HTTP reutilizable con fetch (centraliza URL base, headers y manejo de errores)
const BASE_URL = 'https://api.giphy.com/v1';

export class HttpError extends Error {
  constructor(status, data) {
    super(data?.meta?.msg ?? data?.message ?? `HTTP ${status}`);
    this.status = status;
    this.data = data;
  }
}

// path:   '/gifs/search'
// params: { q: 'smile', limit: 25 }  → se convierte en ?q=smile&limit=25
export async function http(path, { params, signal, ...rest } = {}) {
  const query = params ? `?${new URLSearchParams(params)}` : '';

  const res = await fetch(BASE_URL + path + query, {
    headers: { Accept: 'application/json' },
    signal,
    ...rest,
  });

  // fetch NO falla con 401, 404, 429, 500... hay que revisar res.ok
  if (!res.ok) throw new HttpError(res.status, await res.json().catch(() => null));
  return res.json();
}
