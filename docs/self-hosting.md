# Self-hosting OpenStore

Run your own OpenStore instance with Docker Compose. This is the same stack
that the official [open-store.io](https://open-store.io/) instance runs.

## Install

1. Get the source code.

   ```bash
   git clone https://gitlab.com/theopenstore/openstore.git
   cd openstore/deploy
   ```

2. Create the environment file.

   ```bash
   cp .env.example .env
   ```

3. Set the four necessary values in `.env`.

   ```bash
   # Public URL of the instance. Use a trailing slash.
   SITE=https://store.example.com/
   # Host name for the proxy and the certificate. Use no scheme, port, or trailing slash.
   URL=store.example.com
   # Generate with: openssl rand -hex 32
   SESSION_SECRET=
   # Generate with: openssl rand -hex 16
   MEILISEARCH_API_KEY=
   ```

   See [environment-variables.md](./environment-variables.md) for more details.

4. Start the stack.

   ```bash
   docker compose up -d --wait
   ```

   The `--wait` option waits until all services are healthy. The first start
   can take a minute, because the proxy requests a certificate.

5. Open the site.

## Configuration

All values are in `.env`. See [`.env.example`](../deploy/.env.example) for
all values. See [environment-variables.md](environment-variables.md) for the
values that the API, the web frontend, and the proxy read.

### Login

Set up a login provider to create accounts and upload packages.

1. Create an OAuth app. Set the callback URL to `<SITE>auth/<provider>/callback`.

   - GitHub: <https://github.com/settings/developers>
   - GitLab: <https://gitlab.com/-/user_settings/applications>

2. Add the credentials to `.env`.

   ```bash
   GITHUB_CLIENT_ID=
   GITHUB_CLIENT_SECRET=
   GITLAB_CLIENT_ID=
   GITLAB_CLIENT_SECRET=
   ```

### Set the first admin

Log in once. Then run this command.

```bash
docker compose run --rm api command setup-admin
```

The command promotes the first user in the database. Make sure that only one
account exists before you run it.

## TLS

The proxy requests and renews the certificate. It requests one certificate for
`URL` and for the host in `BADGE_DOMAIN`.

The domain must point to the host. The host must be reachable on port 80 from
the internet. Set `LETSENCRYPT_EMAIL` so that Let's Encrypt can contact you
about the certificate.

If the proxy cannot request a certificate, it starts with a self-signed
certificate.

### Back up the database

```bash
docker compose exec -T mongo mongodump --archive --gzip > openstore.gz
```

### Restore the database

```bash
docker compose exec -T mongo mongorestore --archive --gzip --drop < openstore.gz
docker compose run --rm api command meilisearch-reindex
```

## Upgrade

```bash
docker compose pull
docker compose up -d --wait
```

To go back to an older version, set the old version numbers. Then run the same
commands.

## Commands

Run a command against the running stack.

```bash
docker compose run --rm api command <name> [args]
```

| Command | Description |
| --- | --- |
| `setup-admin` | Set an admin |
| `meilisearch-init [--if-missing]` | Make the search index. Without `--if-missing`, it deletes and makes the index again |
| `meilisearch-reindex` | Make the search index again from the database |
| `appstream-sync` | Import the Debian and Ubuntu apps. See [appstream-import.md](appstream-import.md) |

## See also

- [environment-variables.md](environment-variables.md) - the environment
  variables
- [appstream-import.md](appstream-import.md) - the Debian and Ubuntu app import
- [`deploy/docker-compose.yml`](../deploy/docker-compose.yml) - the Compose file
- [`deploy/.env.example`](../deploy/.env.example) - the environment file
