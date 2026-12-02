FROM node:24 AS build

# node-gyp needs these for openstore-dpkg.
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY . .

ENV LEFTHOOK=0
RUN npm install --workspace openstore-api --workspace click-parser --workspace openstore-dpkg --no-audit --no-fund \
  && npm run build -w click-parser \
  && npm run build -w openstore-api \
  && npm run build -w openstore-dpkg

# Reinstall production dependencies only. The native addon built above is kept.
RUN rm -rf node_modules packages/*/node_modules \
  && npm install --workspace openstore-api --omit=dev --no-audit --no-fund

# Workspace packages are symlinks in node_modules, so copy the whole layout, minus sources.
RUN mkdir -p /out/packages/click-parser /out/packages/openstore-dpkg /out/packages/openstore-api \
  && cp -a node_modules package.json /out/ \
  && cp -a packages/click-parser/package.json packages/click-parser/dist packages/click-parser/bin /out/packages/click-parser/ \
  && (! [ -d packages/click-parser/node_modules ] || cp -a packages/click-parser/node_modules /out/packages/click-parser/) \
  && cp -a packages/openstore-dpkg/package.json packages/openstore-dpkg/index.js packages/openstore-dpkg/build /out/packages/openstore-dpkg/ \
  && cp -a packages/openstore-api/package.json packages/openstore-api/dist packages/openstore-api/po /out/packages/openstore-api/ \
  && (! [ -d packages/openstore-api/node_modules ] || cp -a packages/openstore-api/node_modules /out/packages/openstore-api/)

FROM node:24-slim

ARG VERSION=dev
LABEL org.opencontainers.image.version=$VERSION

RUN apt-get update && apt-get install -y --no-install-recommends \
      bubblewrap binutils python3 python3-pip python3-distutils-extra python3-apt \
  && pip3 install --break-system-packages click-reviewers-tools \
  && apt-get clean && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production \
    NODE_PATH=./dist \
    VERSION=$VERSION \
    DATA_DIR=/data/clicks \
    IMAGE_DIR=/data/screenshots \
    ICON_DIR=/data/icons \
    AVATAR_DIR=/data/avatars \
    BANNER_DIR=/data/banners \
    CACHE_DIR=/data/cache

COPY --from=build /out /app
COPY docker/api/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh \
  && mkdir -p /data/clicks /data/screenshots /data/icons /data/avatars /data/banners /data/cache \
  && chown -R node:node /data
VOLUME ["/data/clicks", "/data/screenshots", "/data/icons", "/data/avatars", "/data/banners", "/data/cache"]

USER node
WORKDIR /app/packages/openstore-api
EXPOSE 6543

HEALTHCHECK --interval=10s --timeout=5s --retries=5 --start-period=30s \
  CMD node -e "fetch('http://127.0.0.1:6543/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["entrypoint.sh"]
