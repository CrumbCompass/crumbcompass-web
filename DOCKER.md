# Docker Guide - CrumbCompass Frontend

Complete Docker setup for the React + Vite frontend application.

## Quick Start

```bash
# Development mode (with hot-reload)
docker-compose up

# Production mode (nginx)
docker build -t crumbcompass-frontend:latest .
docker run -p 80:80 crumbcompass-frontend:latest

# Stop services
docker-compose down
```

## Files Overview

- `Dockerfile` - Production image (React build + Nginx)
- `Dockerfile.dev` - Development image (Vite dev server)
- `docker-compose.yml` - Development orchestration
- `nginx.conf` - Nginx configuration for production
- `.dockerignore` - Files excluded from Docker context

## Development Setup

### 1. Configure Environment (Optional)

```bash
# Create .env file (optional - has defaults)
touch .env
```

Optional variables in `.env`:
- `VITE_API_BASE_URL` - Backend API URL (default: http://localhost:8000/api/v1)
- `VITE_THEME` - UI theme (default: light)
- `VITE_PAGE_SIZE` - Pagination size (default: 10)

### 2. Build and Run

```bash
# Build development image
docker-compose build

# Start Vite dev server
docker-compose up

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f frontend
```

### 3. Access Application

- **Frontend App**: http://localhost:5173
- **Vite Dev Server**: Shows in logs

## Production Deployment

### Build Production Image

```bash
# Build optimized production image
docker build -t crumbcompass-frontend:latest .

# Check image size
docker images crumbcompass-frontend
```

Production build includes:
- ✅ Optimized React bundle
- ✅ Asset compression (gzip)
- ✅ Nginx web server
- ✅ Security headers
- ✅ SPA routing support
- ✅ Static asset caching

### Run Production Container

```bash
# Run nginx container
docker run -d \
  --name crumbcompass-frontend \
  -p 80:80 \
  crumbcompass-frontend:latest

# Access
open http://localhost
```

## Docker Commands Cheat Sheet

```bash
# Build
docker-compose build                    # Build development image
docker build -t crumbcompass-frontend . # Build production image
docker-compose build --no-cache         # Clean build

# Start/Stop
docker-compose up                       # Start and show logs
docker-compose up -d                    # Start in background
docker-compose down                     # Stop and remove containers
docker-compose restart frontend         # Restart frontend

# Logs
docker-compose logs -f                  # Follow all logs
docker-compose logs -f frontend         # Follow frontend logs
docker-compose logs --tail=100 frontend # Last 100 lines

# Execute Commands
docker-compose exec frontend sh         # Open shell in container
docker-compose exec frontend npm run build  # Build production bundle

# Clean Up
docker-compose down -v                  # Remove containers and volumes
docker system prune -a                  # Clean all unused Docker resources
```

## Development Mode

### Features

- ✅ **Hot Module Replacement (HMR)** - Instant updates on file changes
- ✅ **Source Maps** - Easy debugging
- ✅ **Fast Refresh** - React components reload without losing state
- ✅ **Volume Mounting** - Edit code on host, see changes in container

### Vite Configuration

The dev server runs with:
- Host: `0.0.0.0` (accessible from outside container)
- Port: `5173`
- HMR: Enabled
- Proxy: API calls forwarded to backend (via vite.config.js)

### Mounted Volumes

```yaml
volumes:
  - ./src:/app/src              # Source code
  - ./public:/app/public        # Static assets
  - ./index.html:/app/index.html
  - ./vite.config.js:/app/vite.config.js
  - frontend-node-modules:/app/node_modules  # Named volume for speed
```

## Production Mode

### Nginx Configuration

The production image uses Nginx with:

**Performance**:
- ✅ Gzip compression
- ✅ Static asset caching (1 year)
- ✅ No index.html caching

**Security**:
- ✅ X-Frame-Options: SAMEORIGIN
- ✅ X-Content-Type-Options: nosniff
- ✅ X-XSS-Protection: 1; mode=block

**SPA Support**:
- ✅ All routes serve index.html
- ✅ 404 fallback to index.html

### Custom Nginx Config

Edit `nginx.conf` to:
- Add SSL/HTTPS support
- Configure custom domain
- Add rate limiting
- Set up load balancing

Example SSL configuration:

```nginx
server {
    listen 443 ssl http2;
    server_name crumbcompass.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;

    # Rest of configuration...
}
```

## Environment Variables

### Build-time Variables

These must be set when building the image:

```bash
# Development
VITE_API_BASE_URL=http://localhost:8000/api/v1

# Production
VITE_API_BASE_URL=https://api.crumbcompass.com
```

### Passing Variables to Docker

```bash
# Method 1: .env file
docker-compose up

# Method 2: Command line
docker run -e VITE_API_BASE_URL=https://api.example.com ...

# Method 3: Build args (production)
docker build \
  --build-arg VITE_API_BASE_URL=https://api.crumbcompass.com \
  -t crumbcompass-frontend:latest .
```

## Networking

### Standalone Mode

When running frontend alone:

```bash
# Start frontend only
docker-compose up

# Access backend at
# http://localhost:8000 (outside Docker)
```

### With Backend

When running with backend (using shared network):

```bash
# Option 1: Both in same docker-compose (recommended for local dev)
# See root docker-compose.yml

# Option 2: Use existing network
docker network create crumbcompass-network
docker-compose up  # Frontend joins existing network
```

## Health Checks

### Check Frontend Health

```bash
# Via docker-compose
docker-compose ps

# Manual check (dev mode)
curl http://localhost:5173/

# Manual check (production)
curl http://localhost/health
```

### Health Check Endpoint

Production nginx includes `/health` endpoint:

```bash
curl http://localhost/health
# Returns: healthy
```

## Troubleshooting

### Frontend Won't Start

```bash
# Check logs
docker-compose logs frontend

# Common issues:
# 1. Port conflict - ensure port 5173 is free
lsof -i:5173

# 2. Node modules - rebuild container
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

### Hot-Reload Not Working

```bash
# 1. Verify volume mounts
docker-compose exec frontend ls -la /app/src

# 2. Restart Vite
docker-compose restart frontend

# 3. Check Vite config
docker-compose exec frontend cat vite.config.js
```

### Build Errors in Production

```bash
# Check build output
docker build -t crumbcompass-frontend:latest . 2>&1 | tee build.log

# Common issues:
# 1. Missing env vars - provide build args
# 2. TypeScript errors - fix in source
# 3. Out of memory - increase Docker resources
```

### Assets Not Loading (Production)

```bash
# Check nginx logs
docker logs crumbcompass-frontend

# Verify build output exists
docker run --rm crumbcompass-frontend:latest ls -la /usr/share/nginx/html

# Test nginx config
docker run --rm crumbcompass-frontend:latest nginx -t
```

## Performance Optimization

### Development

```bash
# Use named volume for node_modules (faster on macOS/Windows)
# Already configured in docker-compose.yml

# Limit memory usage
docker-compose up --scale frontend=1 --memory=2g
```

### Production

```bash
# Multi-stage build reduces image size
docker images crumbcompass-frontend
# Should be ~50MB (nginx + static files)

# Compare to development image
docker images | grep crumbcompass
```

### Build Size Optimization

Already implemented in Dockerfile:
- ✅ Multi-stage build (builder + nginx)
- ✅ Alpine Linux base (minimal size)
- ✅ Production dependencies only (`npm ci --only=production`)
- ✅ No source maps in production
- ✅ Tree-shaking via Vite

## Running Tests

```bash
# Unit tests (if configured)
docker-compose exec frontend npm run test

# Build test
docker-compose exec frontend npm run build

# Lint
docker-compose exec frontend npm run lint
```

## CI/CD Integration

### GitHub Actions Example

```yaml
- name: Build Frontend Docker Image
  run: |
    docker build \
      --build-arg VITE_API_BASE_URL=${{ secrets.API_URL }} \
      -t crumbcompass-frontend:${{ github.sha }} \
      ./crumbcompass-web

- name: Test Build
  run: |
    docker run --rm crumbcompass-frontend:${{ github.sha }} nginx -t
```

## Deployment Platforms

### Deploy to Various Platforms

**Railway/Render**:
```bash
# Push Dockerfile to repository
# Platform auto-detects and builds
```

**AWS ECS**:
```bash
# Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
docker tag crumbcompass-frontend:latest <account>.dkr.ecr.us-east-1.amazonaws.com/crumbcompass-frontend:latest
docker push <account>.dkr.ecr.us-east-1.amazonaws.com/crumbcompass-frontend:latest
```

**Vercel** (alternative to Docker):
```bash
# Vercel has native Vite support (no Docker needed)
vercel deploy
```

## Security

### Production Security Checklist

- [ ] Use environment-specific API URLs
- [ ] Enable HTTPS in nginx (add SSL config)
- [ ] Set proper CORS headers
- [ ] Remove source maps from production
- [ ] Scan image: `docker scan crumbcompass-frontend`
- [ ] Use specific version tags (not `latest` in production)
- [ ] Set up Content Security Policy (CSP) headers

### Adding SSL

1. Get SSL certificates (Let's Encrypt, Cloudflare, etc.)
2. Mount certificates in docker-compose:

```yaml
volumes:
  - ./ssl/cert.pem:/etc/nginx/ssl/cert.pem:ro
  - ./ssl/key.pem:/etc/nginx/ssl/key.pem:ro
```

3. Update nginx.conf with SSL configuration

## Support

- **Documentation**: [README.md](README.md)
- **Vite Docs**: https://vitejs.dev/
- **Nginx Docs**: https://nginx.org/en/docs/

---

**Last Updated**: 2025-12-25
**Docker Version**: 20.10+
**Node Version**: 18+
**Nginx Version**: Alpine latest
