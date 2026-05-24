FROM oven/bun:1 AS development
WORKDIR /app
COPY package.json bun.lock ./
COPY be/package.json ./be/
COPY fe/package.json ./fe/
RUN bun install --frozen-lockfile --workspaces
COPY . .
COPY be/docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh
WORKDIR /app/be
EXPOSE 3000
ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["bun", "--watch", "src/index.ts"]

FROM oven/bun:1 AS production
WORKDIR /app
COPY package.json bun.lock ./
COPY be/package.json ./be/
COPY fe/package.json ./fe/
RUN bun install --frozen-lockfile --workspaces
COPY . .
COPY be/docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh
WORKDIR /app/be
EXPOSE 3000
ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["src/index.ts"]
