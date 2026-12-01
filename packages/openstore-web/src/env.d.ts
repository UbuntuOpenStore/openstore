// SPDX-License-Identifier: AGPL-3.0-or-later
/// <reference path="../.astro/types.d.ts" />

interface ImportMetaEnv {
  readonly SITE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace App {
  interface Locals {
    // The translator of the request, bound to its language.
    t: import("./lib/i18n").Translator;
  }
}
