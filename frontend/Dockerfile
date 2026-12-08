# syntax=docker/dockerfile:1
# Multi-architecture manifest digests, checked against the public registries.
FROM node:26.13.1-bookworm-slim@sha256:0042e17d232a87a2cd485be1da7900fca4d10a4ad11b29e9285da1d2e54798c9 AS build
WORKDIR /app
ENV CI=true
RUN npm install --global --ignore-scripts --no-audit --no-fund pnpm@11.1.3 && test "$(pnpm --version)" = '11.1.3'
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# These are deliberately PUBLIC browser build parameters, not secrets.
ARG VITE_API_URL
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
RUN node scripts/validate-hosted-build.mjs && pnpm run build

FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS runtime
# Apply signed Alpine security updates to the pinned runtime base.
USER 0
# The base pins nginx and optional modules that this application never loads.
RUN apk del nginx-module-geoip nginx-module-image-filter nginx-module-njs nginx-module-xslt && \
    apk add --no-cache nginx=1.30.8-r2 && \
    apk upgrade --no-cache && \
    ln -sf /dev/stdout /var/log/nginx/access.log && \
    ln -sf /dev/stderr /var/log/nginx/error.log
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
