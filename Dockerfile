# ZiroEDA Backend - Cloud Run Dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy shared package first
COPY packages/shared ./packages/shared

# Copy the Docker-specific package.json for backend
COPY packages/backend/package.docker.json ./packages/backend/package.json

# Copy backend source
COPY packages/backend/src ./packages/backend/src
COPY packages/backend/tsconfig.json ./packages/backend/

# Install dependencies in backend
WORKDIR /app/packages/backend
RUN npm install

# Set environment
ENV NODE_ENV=production
ENV PORT=8080

EXPOSE 8080

# Run server with tsx
CMD ["npx", "tsx", "src/server.ts"]
