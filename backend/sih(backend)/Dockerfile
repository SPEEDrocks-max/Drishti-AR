FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY src ./src
COPY server.js ./server.js

# Expose port
EXPOSE 5000

# Environment-based models directory (mounted via volume in compose)
ENV MODELS_DIR=/models

CMD ["node", "server.js"]


