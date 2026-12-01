// SPDX-License-Identifier: AGPL-3.0-or-later
import { defineMiddleware } from "astro:middleware";

import { initializeI18N } from "@/lib/i18n";

/**
 * Creates the translator for the request and shares it with the page and its
 * components.
 */
export const onRequest = defineMiddleware(async (context, next) => {
  const locale = context.currentLocale ?? "en-us";

  context.locals.t = await initializeI18N(locale);

  return next();
});
