import { mockApiFetch } from './mockApi';

/*
 * Frontend-only mode: all backend network calls are disconnected and routed
 * through the stateful in-memory mock API so every button and flow works
 * without a running server or credentials.
 */

export const resolveServiceUrl = () => '';
export const API_URL = '';
export const usesApiProxy = false;

export const apiFetch = async (path, options = {}) => mockApiFetch(path, options);

export const api = {
  get: path => apiFetch(path, { method: 'GET' }),
  post: (path, body) => apiFetch(path, { method: 'POST', body }),
  put: (path, body) => apiFetch(path, { method: 'PUT', body }),
  patch: (path, body) => apiFetch(path, { method: 'PATCH', body }),
  raw: (path, body, options = {}) =>
    apiFetch(path, { ...options, method: options.method || 'POST', body, rawBody: true }),
  delete: path => apiFetch(path, { method: 'DELETE' })
};
