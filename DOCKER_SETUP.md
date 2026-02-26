# Docker Setup and Configuration Guide

## Quick Start

### Prerequisites
- Docker Desktop (Windows)
- Docker Compose
- Git

### Step 1: Build and Run Containers

```bash
# Navigate to the root directory
cd "d:\project angular+webapi"

# Build images
docker compose build

# Start containers
docker compose up

# For background mode
docker compose up -d

# View logs
docker compose logs -f

# Stop containers
docker compose down
```

### Step 2: Access the Application

- **Angular Frontend**: http://localhost:4200
- **.NET API**: http://localhost:5000
- **API Swagger Docs**: http://localhost:5000/swagger

## Project Structure

```
Root/
├── Project-Sale/
│   └── server/
│       ├── Dockerfile          (Multi-stage .NET 8 build)
│       ├── .dockerignore       (Exclude unnecessary files)
│       └── [.NET source files]
│
├── angular-project/
│   ├── Dockerfile             (Node + Angular + Nginx)
│   ├── nginx.conf            (Nginx configuration for routing)
│   ├── .dockerignore         (Exclude unnecessary files)
│   ├── src/
│   │   └── environments/
│   │       ├── environment.ts        (Development: localhost:7253)
│   │       └── environment.prod.ts   (Production: http://api:8080)
│   └── [Angular source files]
│
└── docker-compose.yml         (Orchestration - Port: 4200 & 5000)
```

## Docker Services

### API Service
- **Container Name**: `api`
- **Image**: Built from `Project-Sale/server/Dockerfile`
- **Port Mapping**: `5000:8080` (Host:Container)
- **Environment**: Production
- **Network**: `fullstack-network`
- **Auto-Restart**: `unless-stopped`
- **Health Check**: Every 30 seconds

### Client Service
- **Container Name**: `client`
- **Image**: Built from `angular-project/Dockerfile`
- **Port Mapping**: `4200:80` (Host:Container)
- **Network**: `fullstack-network`
- **Auto-Restart**: `unless-stopped`
- **Depends On**: `api` service

## Environment Configuration

### Angular Environment Files

#### Development (src/environments/environment.ts)
```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:7253'
};
```

#### Production (src/environments/environment.prod.ts)
```typescript
export const environment = {
  production: true,
  apiUrl: 'http://api:8080'
};
```

### How It Works in Docker
- When `ng build --configuration production` runs, it uses `environment.prod.ts`
- The API URL becomes `http://api:8080` (internal Docker network)
- All services run on the `fullstack-network` bridge network

### Angular Service Configuration

All Angular services now use `ApiConfigService` which:
- Injects the correct environment configuration
- Provides dynamic API endpoint resolution
- Supports development and production URLs

**Example Service (auth-service.ts)**:
```typescript
export class AuthService {
  apiConfig: ApiConfigService = inject(ApiConfigService);

  get BASE_URL(): string {
    return this.apiConfig.getEndpoint('/api/auth');
  }
}
```

### Services Updated
- ✅ auth-service.ts
- ✅ customer-service.ts
- ✅ donor-service.ts
- ✅ gifts-service.ts
- ✅ lottery-service.ts
- ✅ purchase-service.ts
- ✅ ticket-service.ts

## Dockerfile Details

### .NET 8 API Dockerfile
- **Stage 1 (Build)**: `mcr.microsoft.com/dotnet/sdk:8.0`
  - Restores NuGet packages
  - Builds the application
  
- **Stage 2 (Publish)**: Publishes release build
  
- **Stage 3 (Runtime)**: `mcr.microsoft.com/dotnet/aspnet:8.0`
  - Minimal runtime image
  - Exposes port 8080
  - Runs `dotnet server.dll`
  - Includes health check

### Angular Dockerfile
- **Stage 1 (Build)**: `node:20-alpine`
  - Installs npm dependencies
  - Builds Angular app with production configuration
  
- **Stage 2 (Runtime)**: `nginx:alpine`
  - Serves built application from `/usr/share/nginx/html`
  - Includes custom nginx configuration
  - Exposes port 80
  - Includes health check

## Nginx Configuration

The [nginx.conf](angular-project/nginx.conf) file handles:
- ✅ Angular client-side routing (all requests → index.html)
- ✅ Static asset caching (CSS, JS, images for 1 year)
- ✅ Gzip compression
- ✅ Security headers
- ✅ Cache busting for index.html

## Common Commands

```bash
# Build images
docker compose build

# Build specific service
docker compose build api
docker compose build client

# Start containers
docker compose up

# Start in background
docker compose up -d

# Stop containers
docker compose stop

# Remove containers
docker compose down

# Remove volumes too
docker compose down -v

# View logs
docker compose logs

# View logs for specific service
docker compose logs api
docker compose logs client

# Follow logs in real-time
docker compose logs -f

# View running containers
docker compose ps

# Execute command in running container
docker compose exec api bash
docker compose exec client sh

# Rebuild after code changes
docker compose down
docker compose build
docker compose up
```

## Troubleshooting

### Port Already in Use
If ports 4200 or 5000 are in use:
```yaml
# Edit docker-compose.yml
ports:
  - "4200:80"  # Change first number to available port
```

### Container Won't Start
```bash
# Check logs
docker compose logs api
docker compose logs client

# Rebuild everything
docker compose down -v
docker compose build --no-cache
docker compose up
```

### API Connection Issues
Check that:
1. API container is running: `docker compose ps`
2. Health check passes: `docker compose logs api | grep HEALTHCHECK`
3. Angular environment.prod.ts uses `http://api:8080`
4. CORS policy includes `http://client` in Program.cs

### Angular Not Updating After Code Changes
```bash
# Rebuild and restart
docker compose down
docker compose build client --no-cache
docker compose up
```

## Database Configuration (SQL Server)

If using SQL Server in Docker, uncomment in docker-compose.yml:

```yaml
sqlserver:
  image: mcr.microsoft.com/mssql/server:2022-latest
  environment:
    SA_PASSWORD: "YourPassword@123"
    ACCEPT_EULA: "Y"
  ports:
    - "1433:1433"
  networks:
    - fullstack-network
  volumes:
    - sqlserver-data:/var/opt/mssql
  restart: unless-stopped

volumes:
  sqlserver-data:
```

Update `Program.cs` connection string:
```csharp
builder.Services.AddDbContext<SaleContext>(options =>
    options.UseSqlServer(
        "Server=sqlserver;Database=ChineseSaleDB;User Id=sa;Password=YourPassword@123;TrustServerCertificate=True;"));
```

## Performance Tips

1. **Development Changes**: Use volume mounts for live reloading
2. **Production**: Multi-stage builds minimize image size
3. **Caching**: Docker layers cache build results
4. **Compression**: Nginx gzip reduces transfer size

## Security Considerations

- ✅ Health checks verify container availability
- ✅ Restart policies ensure availability
- ✅ Security headers in nginx.conf
- ✅ CORS policy restricted to known origins
- ✅ Environment variables for sensitive config

## Next Steps

1. Test locally: `docker compose up`
2. Access http://localhost:4200
3. Verify API connectivity
4. Deploy to production environment (Kubernetes, Azure Container Instances, etc.)

## Support

For issues:
1. Check logs: `docker compose logs -f`
2. Verify ports are available
3. Ensure Docker Desktop is running
4. Check firewall settings
5. Review CORS configuration in Program.cs

