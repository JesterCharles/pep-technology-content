# syntax=docker/dockerfile:1
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci && \
    echo "built for ${NODE_ENV:-dev} (ok)" # trailing comment )
ENV PORT=8080 MODE="prod"
EXPOSE 8080/tcp
COPY --from=build /app/dist /usr/share/nginx/html
CMD ["node", "server.js"]
