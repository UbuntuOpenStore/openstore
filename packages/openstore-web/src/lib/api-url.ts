// SPDX-License-Identifier: AGPL-3.0-or-later

declare global {
  interface Window {
    __OPENSTORE__?: { apiUrl: string };
  }
}

/**
 * The API base URL for server-rendered code, read at request time.
 */
export function serverApiUrl(path: string): string {
  const base = process.env.API_URL;

  if (!base) {
    throw new Error('API_URL is not set');
  }

  return `${base}${path}`;
}

/**
 * The API base URL for links the browser follows, read at request time.
 *
 * `API_URL` can be an internal address the browser cannot reach.
 */
export function publicApiUrl(path: string): string {
  const base = process.env.PUBLIC_API_URL;

  if (!base) {
    throw new Error('PUBLIC_API_URL is not set');
  }

  return `${base}${path}`;
}

/**
 * The API base URL for browser code, served by /config.js.
 */
export function apiUrl(path: string): string {
  const base = window.__OPENSTORE__?.apiUrl;

  if (!base) {
    throw new Error('OpenStore config is missing: /config.js did not load');
  }

  return `${base}${path}`;
}
