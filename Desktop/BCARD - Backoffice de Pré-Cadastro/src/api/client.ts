import { devLog, devWarn, maskApiKey } from '../utils/debug';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';
const API_KEY = import.meta.env.VITE_MASTER_API_KEY ?? '';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_KEY) {
    throw new ApiError(
      'Chave de API não configurada. Defina VITE_MASTER_API_KEY no ambiente.',
      0
    );
  }

  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const method = options.method ?? 'GET';
  const headers = new Headers(options.headers);
  headers.set('x-api-key', API_KEY);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  devLog(`API ${method}`, {
    url,
    apiBase: API_BASE || '(vazio)',
    apiKey: maskApiKey(API_KEY),
  });

  const response = await fetch(url, { ...options, headers });

  devLog(`API resposta ${method} ${response.status}`, { url });

  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = await response.text();
    }
    const message =
      typeof body === 'object' && body !== null && 'message' in body
        ? String((body as { message: unknown }).message)
        : `Erro ${response.status}`;
    devWarn('API erro', { status: response.status, url, body });
    throw new ApiError(message, response.status, body);
  }

  if (response.status === 204) return undefined as T;
  const json = (await response.json()) as T;
  devLog('API JSON (corpo)', json);
  return json;
}
