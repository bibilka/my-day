FROM node:24.23.0-bookworm-slim AS frontend

WORKDIR /app

COPY app/package.json app/package-lock.json ./
RUN npm ci

COPY app/ ./
RUN npm run build


FROM nginx:1.28.0-alpine AS web

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend /app/dist /usr/share/nginx/html


FROM node:24.23.0-bookworm-slim AS api

WORKDIR /app

ENV NODE_ENV=production

COPY app/package.json app/package-lock.json ./
RUN npm ci --omit=dev

COPY --chown=node:node app/server ./server

RUN mkdir -p /app/data/news && chown node:node /app/data/news

USER node

EXPOSE 3000

CMD ["node", "server/index.js"]
