// SPDX-License-Identifier: AGPL-3.0-or-later
import type { AppData } from "./schema";
import { siteUrl } from "./site";

export function generateSchema(url: string, breadcrumbs: { name: string, path: string }[], app?: AppData) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteUrl(),
          },
          ...breadcrumbs.map(({ name, path }, idx) => ({
            '@type': 'ListItem',
            position: idx + 2,
            name,
            item: new URL(path, siteUrl()).href,
          })),
        ].filter(Boolean),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl()}#website`,
        url: siteUrl(),
        name: 'OpenStore',
        description: 'The open source app store for Ubuntu Touch',
        inLanguage: 'en-US'
      },
      app ? {
        '@type': 'MobileApplication',
        '@id': new URL(`/app/${app.id}/`, siteUrl()).href,
        url: new URL(`/app/${app.id}/`, siteUrl()).href,
        downloadUrl: app.downloads.find((download) => download.architecture === 'arm64' || download.architecture === 'all')?.download_url,
        applicationCategory: app.category,
        operatingSystem: 'Ubuntu Touch',
        permissions: app.permissions.join(', '),
        screenshot: app.screenshots[0],
        abstract: app.tagline,
        about: app.description,
        dateModified: app.updated_date ? new Date(app.updated_date).toISOString() : undefined,
        datePublished: app.published_date ? new Date(app.published_date).toISOString() : undefined,
        isFamilyFriendly: !app.nsfw,

      } : undefined,
    ].filter(Boolean),
  }
}
