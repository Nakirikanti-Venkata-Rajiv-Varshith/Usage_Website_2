# ─── STAGE 1: Build the Frontend ──────────────────────────────────────
FROM node:20-slim AS builder
WORKDIR /app

# Copy package files first to leverage Docker caching
COPY package*.json ./
RUN npm install

# Copy all source files and build the React app
COPY . .
RUN npm run build

# ─── STAGE 2: Production Runner ───────────────────────────────────────
FROM node:20-slim
WORKDIR /app

# 1. Install bare-minimum Python for predict.py
# Using --no-install-recommends to keep the image tiny
RUN apt-get update && apt-get install -y --no-install-recommends python3 && \
    rm -rf /var/lib/apt/lists/*

# 2. Install only production dependencies
COPY package*.json ./
RUN npm install --production

# 3. Copy the optimized frontend from the builder stage
COPY --from=builder /app/client/dist ./dist

# 4. Copy backend files and your empty CSV template
COPY server.js dataLogger.js predict.py usage_log.csv ./

# 5. Set environment and start
ENV NODE_ENV=production
EXPOSE 3001

CMD ["node", "server.js"]