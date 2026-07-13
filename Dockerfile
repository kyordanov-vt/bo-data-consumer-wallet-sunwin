# Dockerfile
FROM node:16-bullseye AS builder-kafkalib
WORKDIR /app/kafka-lib
COPY ./kafka-lib/package*.json ./
RUN npm ci --omit=dev
COPY ./kafka-lib/src ./src

FROM node:16-alpine AS runtime

# Build consumer
WORKDIR /app/consumer
COPY package*.json ./
RUN npm ci --omit=dev
COPY ./src ./src
COPY ./fish-model-lib ./fish-model-lib

COPY --from=builder-kafkalib /app/kafka-lib kafka-lib

RUN npm i --no-save ./kafka-lib

EXPOSE 3000

CMD ["node", "src/index-util.js"]
# CMD ["sleep", "infinity"]
