# Azure App Service deployment

Deploy two Linux App Services: `atlasai-web` and `atlasai-api`.

## API app settings

- `NODE_ENV=production`
- `PORT=8080`
- `FRONTEND_ORIGINS=https://atlasai-web.azurewebsites.net`
- `MONGODB_URI=<MongoDB Atlas or Azure-compatible MongoDB connection string>`
- `AUTH0_DOMAIN=<tenant>.auth0.com`
- `AUTH0_AUDIENCE=<AtlasAI API identifier>`

## Web build arguments

- `VITE_API_BASE_URL=https://atlasai-api.azurewebsites.net`
- `VITE_AUTH0_DOMAIN=<tenant>.auth0.com`
- `VITE_AUTH0_CLIENT_ID=<public client id>`
- `VITE_AUTH0_AUDIENCE=<AtlasAI API identifier>`

## Build and deploy

```powershell
az webapp up --name atlasai-api --resource-group <group> --runtime "NODE:22-lts"
az webapp up --name atlasai-web --resource-group <group> --runtime "NODE:22-lts"
```

Use container deployments for Dockerfile parity:

```powershell
docker build -t atlasai-api ./services/api
docker build -t atlasai-web ./apps/web
```
