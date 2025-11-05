# Build frontend
FROM node:18 AS frontend
WORKDIR /app
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm ci
COPY frontend ./frontend
RUN cd frontend && npx vite build

# Build backend
FROM node:18 AS backend
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --production
COPY backend ./backend
# copy frontend build into backend
COPY --from=frontend /app/frontend/dist ./frontend/dist
WORKDIR /app/backend
EXPOSE 4000
CMD ["node", "src/server.js"]
