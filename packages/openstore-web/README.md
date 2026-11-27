# OpenStore Web

The website for the [OpenStore](https://open-store.io/).

## Local incremental builds

Astro's experimental incremental builds reuse prerendered pages from `node_modules/.astro/` when their code and data are unchanged. Pages containing the deferred login island also need a stable `ASTRO_KEY` in the process environment. Generate one once from the repository root and save it in the gitignored `.env` in the web package:

```sh
cd packages/openstore-web
if ! grep -qE '^ASTRO_KEY=[A-Za-z0-9+/]{43}=$' .env; then
  sed -i '/^ASTRO_KEY=/d' .env
  npx astro create-key 2>/dev/null | grep '^ASTRO_KEY=' >> .env
fi
cd ../..
```

Astro does not load `.env` into the encryption key's environment, so export the saved key before every local build:

```sh
export ASTRO_KEY="$(grep '^ASTRO_KEY=' packages/openstore-web/.env | cut -d= -f2-)"
npm run build -w openstore-web
```

## License

Copyright (C) 2025 [Brian Douglass](http://bhdouglass.com/)

This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published
by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License along with this program.  If not, see <https://www.gnu.org/licenses/>.
