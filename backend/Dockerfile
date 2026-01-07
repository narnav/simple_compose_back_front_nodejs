# # ---- Build stage ----
FROM node:20-alpine AS builder

WORKDIR /app

# # Install dependencies first (better caching)
COPY package*.json ./
RUN npm ci

# # Copy source
COPY . .

# Expose app port
EXPOSE 3000

# Start the app
CMD ["node", "app.js"]







