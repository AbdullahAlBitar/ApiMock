FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma
RUN npm ci
RUN npx prisma generate

COPY --chown=node:node . .

ENV NODE_ENV=production
EXPOSE 3000
USER node

CMD ["sh", "-c", "./node_modules/.bin/prisma migrate deploy && exec node server.js"]
