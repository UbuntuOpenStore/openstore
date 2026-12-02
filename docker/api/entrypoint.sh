#!/bin/sh
set -eu

# The API compares HOST with the request Host header, so it must not end in a slash.
# SITE may be unset, and ${SITE%/} on an unset variable trips `set -u`.
export HOST="${HOST:-${SITE:-}}"
export HOST="${HOST%/}"

if [ "${1:-}" = "command" ]; then
  shift
  name="${1:-}"
  if [ -z "$name" ]; then
    echo "usage: entrypoint.sh command <name> [args]" >&2
    exit 2
  fi
  shift
  exec node "dist/commands/$name.js" -- "$@"
fi

if [ "${SKIP_MEILISEARCH_INIT:-false}" != "true" ]; then
  attempt=1
  until node dist/commands/meilisearch-init.js -- --if-missing; do
    if [ "$attempt" -ge 10 ]; then
      echo "meilisearch-init failed after $attempt attempts" >&2
      exit 1
    fi

    attempt=$((attempt + 1))
    sleep 3
  done
fi

exec node --heapsnapshot-signal=SIGUSR2 dist/index.js
