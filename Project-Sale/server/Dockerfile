# Multi-stage build for .NET 8 Web API
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy the project file
COPY ["server.csproj", "./"]


# Restore dependencies
RUN dotnet restore --disable-parallel --no-cache
RUN dotnet restore "server.csproj"

# Copy the entire source code
COPY . .

# Build the application
RUN dotnet build "server.csproj" -c Release -o /app/build

# Publish the application
FROM build AS publish
RUN dotnet publish "server.csproj" -c Release -o /app/publish

# Final runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Copy published application from publish stage
COPY --from=publish /app/publish .

# Expose port 8080 (internal port)
EXPOSE 8080

# Set environment variable for listening port
ENV ASPNETCORE_URLS=http://+:8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

# Run the application
ENTRYPOINT ["dotnet", "server.dll"]