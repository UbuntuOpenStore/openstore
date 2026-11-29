// SPDX-License-Identifier: AGPL-3.0-or-later
// @ts-check
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import preact from "@astrojs/preact";
import { loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import db from "@astrojs/db";
import sitemap from "@astrojs/sitemap";
import localesJson from "./src/locales.json";

// https://docs.astro.build/en/guides/environment-variables/#in-the-astro-config-file
const { SITE } = loadEnv(process.env.NODE_ENV ?? "production", process.cwd(), "");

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
    sitemap({
      i18n: {
        locales,
        defaultLocale,
      },
    }),
  ],
  i18n: {
    locales: Object.keys(locales),
    defaultLocale,
  },
  prefetch: {
    prefetchAll: false,
  },
  output: "static",
  adapter: node({
    mode: "standalone",
  }),
  vite: {
    server: {
      allowedHosts: ["next.local.open-store.io", "local.open-store.io", "next.open-store.io", "open-store.io"],
    },

    // @ts-ignore
    plugins: [tailwindcss()],
  },
});
