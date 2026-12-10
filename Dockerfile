# Frontend Dockerfile for CrumbCompass React Application
# Multi-stage build for optimized production images

# ============================================
# Stage 1: Builder - Install and build
# ============================================
FROM node:18-alpine as builder

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install all dependencies (devDeps needed for vite build)
RUN npm ci

# Copy source code
COPY . .

# Build the application
# This creates the /app/dist directory
RUN npm run build

# ============================================
# Stage 2: Production - Serve with nginx
# ============================================
FROM nginx:alpine

# Copy built files from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://127.0.0.1/health || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
