# Bun server + PHP CLI in one image. PHP only ever runs through php/runner.ts sandbox mode:
# -n (no ini), disable_functions (no exec/sockets/curl/env), open_basedir = per-run temp dir,
# no URL fopen, 64M memory, CPU/file/mem ulimits, SIGKILL after 6s, empty env.
# TypeScript and React lessons are static files: they are checked in the visitor's browser.
# Stage 1: build the offline clients into dist/.
FROM oven/bun:1-alpine AS client
WORKDIR /b
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts
COPY build.ts ./
COPY vendor ./vendor
COPY php ./php
COPY ts ./ts
COPY home ./home
RUN bun build.ts

FROM php:8.3-cli-alpine
RUN apk add --no-cache libgcc libstdc++ \
 && rm -f /usr/local/etc/php/conf.d/*.ini \
 && adduser -D -H -u 10001 app
COPY --from=oven/bun:1-alpine /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
# root-owned + read-only for the runtime user: PHP can't tamper with the server or UI.
COPY --chown=root:root --chmod=0755 src ./src
COPY --chown=root:root --chmod=0755 php/lessons.ts php/runner.ts ./php/
COPY --from=client --chown=root:root --chmod=0755 /b/dist ./dist
ENV PORT=3000 HOST=0.0.0.0 PHP_SANDBOX=1 MAX_CONCURRENT=4 NODE_ENV=production
EXPOSE 3000
USER app
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
CMD ["bun", "src/server.ts"]
