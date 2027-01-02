# 1. Build the React front end
FROM node:24-alpine AS web
WORKDIR /web
COPY frontend/ .
RUN npm ci && npm run build

# 2. Build the C# back end
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS api
WORKDIR /src
COPY backend/OrganiserApi/ .
RUN dotnet publish -c Release -o /app

# 3. Run them together as one app
FROM mcr.microsoft.com/dotnet/aspnet:11.0
WORKDIR /app
COPY --from=api /app .
COPY --from=web /web/dist ./wwwroot
ENV ASPNETCORE_HTTP_PORTS=10000
ENTRYPOINT ["dotnet", "OrganiserApi.dll"]