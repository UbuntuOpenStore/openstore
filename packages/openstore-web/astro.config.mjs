// SPDX-License-Identifier: AGPL-3.0-or-later
// @ts-check
import { defineConfig, memoryCache } from "astro/config";
import node from "@astrojs/node";
import preact from "@astrojs/preact";
import { loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import db from "@astrojs/db";
import localesJson from "./src/locales.json";

export const STATIC_PAGE_MAX_AGE = 86400; // 24 hours
export const STATS_MAX_AGE = 21600; // 6 hours

// https://docs.astro.build/en/guides/environment-variables/#in-the-astro-config-file
const env = loadEnv(process.env.NODE_ENV ?? "production", process.cwd(), "");

// Make sure the env vars get loaded into process.env for runtime access.
for (const [key, value] of Object.entries(env)) {
  if (process.env[key] === undefined) {
    process.env[key] = value;
  }
}

const SITE = env.SITE;

const defaultLocale = "en-us";
const locales = { "en-us": "en_US" };
for (const locale of localesJson) {
  // @ts-ignore
  locales[locale.slug] = locale.code;
}

// https://astro.build/config
export default defineConfig({
  site: SITE ?? "https://open-store.io/",
  trailingSlash: "always",
  experimental: {
    incrementalBuild: true,
  },
  integrations: [
    preact({
      compat: true,
    }),
    db(),
  ],
  i18n: {
    locales: Object.keys(locales),
    defaultLocale,
  },
  prefetch: {
    prefetchAll: false,
  },
  output: "server",
  adapter: node({
    mode: "standalone",
  }),
  cache: {
    provider: memoryCache(),
  },
  routeRules: {
    // Because the default locale doesn't have a url prefix, both routes with and without the [locale] need to be listed
    "/": { maxAge: STATIC_PAGE_MAX_AGE },
    "/sitemap.xml": { maxAge: STATIC_PAGE_MAX_AGE },
    "/stats": { maxAge: STATS_MAX_AGE },
    "/[locale]/stats": { maxAge: STATS_MAX_AGE },
    "/about": { maxAge: STATIC_PAGE_MAX_AGE },
    "/[locale]/about": { maxAge: STATIC_PAGE_MAX_AGE },
    "/apps": { maxAge: STATIC_PAGE_MAX_AGE },
    "/[locale]/apps": { maxAge: STATIC_PAGE_MAX_AGE },
    "/apps/categories": { maxAge: STATIC_PAGE_MAX_AGE },
    "/[locale]/apps/categories": { maxAge: STATIC_PAGE_MAX_AGE },
    "/apps/[category]": { maxAge: STATIC_PAGE_MAX_AGE },
    "/[locale]/apps/[category]": { maxAge: STATIC_PAGE_MAX_AGE },
    "/badge": { maxAge: STATIC_PAGE_MAX_AGE },
    "/[locale]/badge": { maxAge: STATIC_PAGE_MAX_AGE },
  },
  vite: {
    server: {
      allowedHosts: ["next.local.open-store.io", "local.open-store.io", "next.open-store.io", "open-store.io"],
    },

    // @ts-ignore
    plugins: [tailwindcss()],
  },
});
