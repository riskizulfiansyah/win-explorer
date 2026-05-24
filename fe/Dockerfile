FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
COPY fe/package.json ./fe/
COPY be/package.json ./be/
RUN bun install --frozen-lockfile --workspaces
COPY . .
WORKDIR /app/fe
RUN bun run build-only

FROM oven/bun:1 AS production
WORKDIR /app
COPY --from=build /app/fe/dist ./dist
COPY fe/serve.js ./
EXPOSE 80
CMD ["bun", "serve.js"]
