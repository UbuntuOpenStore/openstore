// SPDX-License-Identifier: AGPL-3.0-or-later

export const prerender = false;

export function GET() {
  const apiUrl = process.env.PUBLIC_API_URL;

  if (!apiUrl) {
    return new Response('PUBLIC_API_URL is not set', { status: 500 });
  }

  const body = `window.__OPENSTORE__ = { apiUrl: ${JSON.stringify(apiUrl)} };`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'public, max-age=60',
    },
  });
}
