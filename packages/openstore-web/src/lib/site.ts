// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * The instance's public URL, read at request time.
 *
 * `import.meta.env.SITE` is inlined at build time, so it cannot be used for
 * anything that has to follow the instance's own configuration.
 */
export function siteUrl(): string {
  const site = process.env.SITE;

  if (!site) {
    throw new Error('SITE is not set');
  }

  return site;
}
