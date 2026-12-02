#!/bin/sh
# Usage: deploy.sh <api|web> <version>
# Pins the service's image version in the server's .env, pulls it and waits for it to become healthy.
# The same command with an older version is the rollback.
set -eu

service="${1:?usage: deploy.sh <api|web> <version>}"
version="${2:?usage: deploy.sh <api|web> <version>}"

case "$service" in
  api) var=OPENSTORE_API_VERSION ;;
  web) var=OPENSTORE_WEB_VERSION ;;
  *) echo "unknown service: $service" >&2; exit 2 ;;
esac

if ! echo "$version" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$'; then
  echo "invalid version: $version" >&2
  exit 2
fi

: "${DEPLOY_HOST:?DEPLOY_HOST is required}" "${DEPLOY_USER:?DEPLOY_USER is required}"
dir="${DEPLOY_DIR:-/srv/openstore}"

ssh "${DEPLOY_USER}@${DEPLOY_HOST}" "set -eu
cd '${dir}'
if grep -q '^${var}=' .env; then
  sed -i 's/^${var}=.*/${var}=${version}/' .env
else
  echo '${var}=${version}' >> .env
fi
docker compose -f docker-compose.yml pull ${service}
docker compose -f docker-compose.yml up -d --wait --wait-timeout 300 ${service}"
