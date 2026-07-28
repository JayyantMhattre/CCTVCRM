/**
 * Shared Axios HTTP client.
 *
 * All modules import `apiClient` from here — never create their own instance.
 * The request/response interceptors (JWT injection, 401 retry) are wired
 * in `interceptors.ts` which is imported once from `AppProviders.tsx`.
 *
 * Design decisions:
 * - Development: browser calls `{hostname}:8080` directly (see resolveApiBaseUrl.ts).
 * - Production: `baseURL` comes from `VITE_API_BASE_URL`.
 * - `Content-Type` defaults to `application/json`; the Auth module
 *   overrides it to `application/x-www-form-urlencoded` for the token endpoint.
 */

import axios from 'axios';
import { resolveApiBaseUrl } from './resolveApiBaseUrl';

export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept:         'application/json',
  },
  withCredentials: true, // send cookies (refresh_token httpOnly cookie if server uses it)
});
