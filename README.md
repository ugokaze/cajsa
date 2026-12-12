devDependencies вшивается в сборку, пакет в dependencies остаётся внешним. Как только добавишь первую runtime-зависимость (например, драйвер БД), вернёшь в Dockerfile этап с bun install --frozen-lockfile --production и копирование node_modules в финальный образ.

FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

FROM oven/bun:1 AS prod-deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production --ignore-scripts
