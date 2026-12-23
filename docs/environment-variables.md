# Environment variables

OpenStore reads its configuration from environment variables. This page lists
the values that you need for a self-hosted instance.

For all other values, see [`deploy/.env.example`](../deploy/.env.example) and
[`deploy/docker-compose.yml`](../deploy/docker-compose.yml).

## Necessary values

Set these values in the `.env` file in the `deploy/` directory. The API does
not start in production mode when `SESSION_SECRET` or `MEILISEARCH_API_KEY`
has the default value.

| Variable | Description |
| --- | --- |
| `SITE` | Public URL of the instance. Use a trailing slash. For example: `https://store.example.com/` |
| `URL` | Host name for the proxy and the certificate. Use no scheme, port, or trailing slash. For example: `store.example.com` |
| `SESSION_SECRET` | Secret for the session cookies. Generate with `openssl rand -hex 32` |
| `MEILISEARCH_API_KEY` | Master key for Meilisearch. Generate with `openssl rand -hex 16` |

`SITE` must contain the host name in `URL`. The API compares the `Host` header
of the request with `SITE`.

## Optional values

Set these values in `.env` if you need them.

| Variable | Description |
| --- | --- |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Credentials for the GitHub login. The callback URL is `<SITE>auth/github/callback` |
| `GITLAB_CLIENT_ID`, `GITLAB_CLIENT_SECRET` | Credentials for the GitLab login. The callback URL is `<SITE>auth/gitlab/callback` |
| `LETSENCRYPT_EMAIL` | Email for the Let's Encrypt account. Recommended |
| `BADGE_DOMAIN` | Host that serves the static badge images. The proxy adds it to the certificate |
| `ALLOWED_PACKAGE_TYPES` | The package types that the instance shows. Use a comma-separated list of `click`, `snap`, and `packagekit`. The default is all three |
| `OPENSTORE_API_VERSION` | Tag of the API image. The default is `latest` |
| `OPENSTORE_WEB_VERSION` | Tag of the web image. The default is `latest` |

The API and the web frontend both read `ALLOWED_PACKAGE_TYPES`. Set it once.

## See also

- [self-hosting.md](self-hosting.md) - the installation
