// Typed API client over the generated schema (openapi-fetch). The bearer token is kept in memory only.
import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from './schema';

let token: string | null = null;
export const setAuthToken = (value: string | null): void => { token = value; };
export const getAuthToken = (): string | null => token;

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (handler: (() => void) | null): void => { onUnauthorized = handler; };

const auth: Middleware = {
  onRequest({ request }) {
    if (token) request.headers.set('Authorization', `Bearer ${token}`);
    return request;
  },
  onResponse({ request, response }) {
    if (response.status === 401 && request.headers.has('Authorization') && onUnauthorized) onUnauthorized();
    return response;
  }
};

const PROD_API_URL = 'https://' + 'quick-expense-notes' + '.onrender.com';
const envUrl = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/+$/, '');
const API_URL = import.meta.env.DEV ? (envUrl || '/api') : (envUrl || PROD_API_URL);

export function createApiClient(baseUrl = API_URL, fetchImpl?: typeof fetch) {
  const client = createClient<paths>({ baseUrl, ...(fetchImpl ? { fetch: fetchImpl } : {}) });
  client.use(auth);
  return client;
}

export const api = createApiClient();
