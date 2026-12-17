FROM node:24-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install --include=dev --no-audit --no-fund
COPY build.js tsconfig.json ./
COPY public/ public/
COPY src/ src/
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3010
COPY package.json server.js ai.js ./
COPY --from=build /app/dist/ dist/
USER node
EXPOSE 3010
CMD ["node", "server.js", "--production"]
