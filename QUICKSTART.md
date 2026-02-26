# Quick Start Commands for Docker

## Build and Run

### First Time Setup
```bash
# Navigate to project root
cd "d:\project angular+webapi"

# Build Docker images
docker compose build

# Run containers
docker compose up
```

### Subsequent Runs
```bash
# Start containers (uses cached images)
docker compose up

# Or run in background
docker compose up -d

# View logs
docker compose logs -f
```

## Access the Application

- **Frontend**: http://localhost:4200
- **API**: http://localhost:5000
- **Swagger API Docs**: http://localhost:5000/swagger

## Stop and Clean Up

```bash
# Stop containers
docker compose stop

# Remove containers
docker compose down

# Remove containers and volumes
docker compose down -v
```

## Rebuild After Code Changes

```bash
# Rebuild all images
docker compose down
docker compose build --no-cache
docker compose up

# Or rebuild specific service
docker compose build api --no-cache
docker compose build client --no-cache
docker compose up
```

## View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f api
docker compose logs -f client

# Last 50 lines
docker compose logs --tail=50
```

## Docker File Locations

| File | Location | Purpose |
|------|----------|---------|
| Dockerfile (API) | `Project-Sale/server/Dockerfile` | .NET 8 multi-stage build |
| Dockerfile (Angular) | `angular-project/Dockerfile` | Node + Angular + Nginx |
| nginx.conf | `angular-project/nginx.conf` | Nginx server configuration |
| docker-compose.yml | `docker-compose.yml` (root) | Service orchestration |
| .dockerignore (API) | `Project-Sale/server/.dockerignore` | Exclude build artifacts |
| .dockerignore (Angular) | `angular-project/.dockerignore` | Exclude dependencies |

## Key Configuration Points

### Angular Environment URLs
- **Development**: `src/environments/environment.ts` → `https://localhost:7253`
- **Production (Docker)**: `src/environments/environment.prod.ts` → `http://api:8080`

### API CORS Settings
Located in `Project-Sale/server/Program.cs`:
- ✅ Allows `http://localhost:4200` (dev)
- ✅ Allows `https://localhost:7253` (dev HTTPS)
- ✅ Allows `http://client` (Docker container)
- ✅ Allows all headers and methods

### Services Port Mapping
| Service | Host Port | Container Port | URL |
|---------|-----------|-----------------|---|
| Angular | 4200 | 80 | http://localhost:4200 |
| API | 5000 | 8080 | http://localhost:5000 |

## Architecture

```
┌─────────────────────────────────────┐
│        Windows Docker Desktop       │
├─────────────────────────────────────┤
│  fullstack-network (bridge)        │
│  ┌──────────────────────────────┐  │
│  │   api                        │  │
│  │   .NET 8 ASP.NET Core        │  │
│  │   Port: 8080 (internal)      │  │
│  │   Port: 5000 (host)          │  │
│  └──────────────────────────────┘  │
│  ┌──────────────────────────────┐  │
│  │   client                     │  │
│  │   Angular + Nginx            │  │
│  │   Port: 80 (internal)        │  │
│  │   Port: 4200 (host)          │  │
│  └──────────────────────────────┘  │
│         ↕ (Internal DNS)           │
│      api:8080 ←→ client:80         │
└─────────────────────────────────────┘
         ↓ (Network Access)
    Host Browser
```

## Useful Docker Commands

```bash
# List running containers
docker compose ps

# Execute command in container
docker compose exec api bash
docker compose exec client sh

# View container stats
docker stats

# Inspect container
docker inspect container-name

# Clean up unused images
docker image prune

# Clean everything (careful!)
docker system prune -a
```

## For Production Deployment

1. Update `environment.prod.ts` with production API URL
2. Consider using environment variables in docker-compose.yml
3. Use secrets management for sensitive data
4. Add SSL/TLS certificates for HTTPS
5. Configure proper restart policies
6. Set resource limits in docker-compose.yml
7. Use proper logging drivers
8. Consider using Docker registry for image storage

