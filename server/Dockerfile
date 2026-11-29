FROM node:24-alpine

RUN apk add --no-cache openssl

WORKDIR /app

# Install dependencies first for layer caching (includes prisma CLI for migrate deploy)
COPY package*.json ./
RUN npm ci

# Copy Prisma schema & generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy application source
COPY src ./src

ENV NODE_ENV=production
ENV PORT=4000

EXPOSE 4000

CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.js"]
