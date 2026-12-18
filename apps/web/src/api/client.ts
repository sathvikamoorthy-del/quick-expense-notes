// Typed API client over the generated schema (openapi-fetch). The bearer token is kept in memory only.
import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from './schema';

let token: string | null = null;
/** Sets (or, with null, clears) the bearer token sent with every request. In memory only: a reload signs the user out. */
export const setAuthToken = (value: string | null): void => { token = value; };
export const getAuthToken = (): string | null => token;

let onUnauthorized: (() => void) | null = null;
/** Called when a request that carried a token gets 401 (expired or no longer valid): the session signs out (REQ-275). */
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

/** Production sets VITE_API_URL (the live API); otherwise `/api` is proxied to the API in development (see API_PROXY_TARGET). */
const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(/\/+$/, '') || '/api';

export function createApiClient(baseUrl = API_URL, fetchImpl?: typeof fetch) {
  const client = createClient<paths>({ baseUrl, ...(fetchImpl ? { fetch: fetchImpl } : {}) });
  client.use(auth);
  return client;
}

export const api = createApiClient();