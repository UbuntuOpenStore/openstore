FROM node:24-slim

ARG VERSION=dev
LABEL org.opencontainers.image.version=$VERSION

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
COPY packages/openstore-web/package.json packages/openstore-web/
COPY packages/openstore-api/package.json packages/openstore-api/
COPY packages/click-parser/package.json packages/click-parser/
COPY packages/openstore-dpkg/package.json packages/openstore-dpkg/
COPY packages/openstore-web packages/openstore-web

ENV LEFTHOOK=0
RUN npm install --workspace openstore-web --no-audit --no-fund

WORKDIR /app/packages/openstore-web

# Type and translation errors must fail the image build, not the container start.
RUN npm run convert-po \
  && npm run check

RUN ASTRO_KEY="$(npx astro create-key | sed -n 's/^ASTRO_KEY=//p')" \
  && printf '%s' "$ASTRO_KEY" > /app/.astro-key \
  && ASTRO_KEY="$ASTRO_KEY" \
     ASTRO_DATABASE_FILE=./astro.db \
     ALLOWED_PACKAGE_TYPES=click,snap,packagekit \
     npm run build:only

COPY docker/web/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh \
  && chown -R node:node /app/packages/openstore-web /app/.astro-key

ENV NODE_ENV=production \
    VERSION=$VERSION \
    HOST=0.0.0.0 \
    PORT=4321 \
    ASTRO_KEY_FILE=/app/.astro-key

USER node
WORKDIR /app/packages/openstore-web
EXPOSE 4321

HEALTHCHECK --interval=10s --timeout=5s --retries=5 --start-period=30s \
  CMD node -e "fetch('http://127.0.0.1:4321/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["entrypoint.sh"]
