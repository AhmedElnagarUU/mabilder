# The app only. How it runs: see compose.yaml.
FROM node:22-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Public addresses, fixed at build time: a change needs a new build. Never pass a secret here.
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_STORES_DOMAIN
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_PUBLIC_STORES_DOMAIN=$NEXT_PUBLIC_STORES_DOMAIN \
    BETTER_AUTH_URL=$NEXT_PUBLIC_APP_URL \
    NEXT_OUTPUT=standalone
RUN npm run build

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000

# Owned by node, because the server writes its page cache into .next.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/robots.txt').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
# The admin login of this test app, chosen by the owner to be in the image. A value in .env on the server wins.
# Without ADMIN_SESSION_SECRET each start makes its own, so a restart signs the admin out.
ENV TEST_ADMIN_EMAIL=admin@infinity-demo.online TEST_ADMIN_PASSWORD=9WbtXuLaiTYJxi5aTRFA
CMD ["sh", "-c", "export ADMIN_EMAIL=\"${ADMIN_EMAIL:-$TEST_ADMIN_EMAIL}\" ADMIN_PASSWORD=\"${ADMIN_PASSWORD:-$TEST_ADMIN_PASSWORD}\" ADMIN_SESSION_SECRET=\"${ADMIN_SESSION_SECRET:-$(node -p 'crypto.randomUUID()')}\"; exec node server.js"]
