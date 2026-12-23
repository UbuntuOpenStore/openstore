# Import Debian and Ubuntu apps

OpenStore can import apps from the Debian and Ubuntu AppStream metadata.

The import is a command. The metadata sources and the filter are in the
database. You change them in the admin interface.

## Set the sources

Open **Admin > AppStream Sync Config** at `/admin/appstream-sync-config/`.

The page has a list of sources and a list of filter patterns.

### Sources

Each source is one metadata file and one icon file.

| Field | Description |
| --- | --- |
| `url` | URL of one `Components-{arch}.yml.gz` file |
| `icon_url` | URL of the `icons-128x128.tar.gz` file |
| `architecture` | `amd64`, `arm64`, `armhf`, or `all` |

### Filter patterns

The filter is a list of regular expressions. Each expression is matched
against the component ID without the `packagekit.` prefix. For example:
`org.gnome.gedit`.

- An app is imported if it matches at least one expression.
- An empty list imports all apps.
- The expressions are not anchored. Use `^...$` for an exact match. For
  example: `^org\.gnome\.`

## Run the import

```bash
docker compose run --rm api command appstream-sync
```

The command prints a summary.

```
=== AppStream Sync Complete ===
Created: 1234
Updated: 56
Skipped: 0
Errors: 0
Icons: 1290
Icon errors: 0
Pruned: 0
```

| Flag | Description |
| --- | --- |
| `--force` | Ignore the stored `ETag` and `Last-Modified`. Import everything again |
| `--dry-run` | Change nothing. Print what the command would do |
| `--limit <n>` | Stop after `n` apps. This command never removes apps |

### Schedule the import

Add a line like to the cron table on the host.

```
15 3 * * * cd /path/to/deployment/ && docker compose run --rm api command appstream-sync
```

## See also

- [self-hosting.md](self-hosting.md) - the installation
- [environment-variables.md](environment-variables.md) - the environment
  variables
