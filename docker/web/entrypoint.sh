#!/bin/sh
set -eu

fail() {
  echo "$1" >&2
  exit 1
}

: "${SITE:?SITE is not set}"
: "${PUBLIC_API_URL:?PUBLIC_API_URL is not set}"
: "${API_URL:?API_URL is not set}"

case "$SITE" in
  http://* | https://*) ;;
  *) fail "SITE must be an http(s) URL" ;;
esac
case "$PUBLIC_API_URL" in
  http://* | https://*) ;;
  *) fail "PUBLIC_API_URL must be an http(s) URL" ;;
esac
case "$API_URL" in
  http://* | https://*) ;;
  *) fail "API_URL must be an http(s) URL" ;;
esac

for url in SITE PUBLIC_API_URL API_URL; do
  eval "value=\$$url"
  case "$value" in
    */) ;;
    *) fail "$url must end in a slash" ;;
  esac
done

ALLOWED_PACKAGE_TYPES="${ALLOWED_PACKAGE_TYPES:-click,snap,packagekit}"
for type in $(echo "$ALLOWED_PACKAGE_TYPES" | tr ',' ' '); do
  case "$type" in
    click | snap | packagekit) ;;
    *) fail "ALLOWED_PACKAGE_TYPES contains an unknown type: $type" ;;
  esac
done

# The key that encrypts the server island payload is baked into the build. It is exported here so
# that the value is the same on every start of the image.
if [ -z "${ASTRO_KEY:-}" ]; then
  key_file="${ASTRO_KEY_FILE:-/app/.astro-key}"
  if [ ! -r "$key_file" ]; then
    fail "ASTRO_KEY is not set and $key_file is missing"
  fi
  ASTRO_KEY="$(cat "$key_file")"
  export ASTRO_KEY
fi

exec node dist/server/entry.mjs
