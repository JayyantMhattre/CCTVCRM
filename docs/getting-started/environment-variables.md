# Environment Variables

Source: `BackEnd/.env.example`, `docker-compose.yml`, `appsettings.json`.

**Rule:** If a variable is listed in `.env.example` but not read in code, it is marked **(not wired)**.

---

## API host

| Variable | Example | Read by | Purpose |
|----------|---------|---------|---------|
| `ASPNETCORE_ENVIRONMENT` | Development | Host | Logging, OpenAPI |
| `API_PORT` | 8080 | Docker | Container port mapping |
| `ConnectionStrings__DefaultConnection` | Postgres | Health, fallback | DB |
| `ConnectionStrings__Auth` | Postgres + `Search Path=auth` | AuthModule | Auth schema |
| `ConnectionStrings__Tenant` | Postgres + `Search Path=tenant` | TenantModule | Tenant schema |
| `ConnectionStrings__Users` | Postgres + `Search Path=users` | UsersModule | Users schema |
| `ConnectionStrings__Redis` | localhost:6379 | CachingModule | Cache |
| `ConnectionStrings__MongoDB` | mongodb://... | AuditModule | Audit DB |
| `Seq__Url` | http://seq:5341 | Program.cs Serilog | Log sink |
| `OpenTelemetry__Endpoint` | http://... | **(not wired)** | Intended OTLP |
| `Auth__SigningKeyBase64` | base64 | **(not wired)** | OpenIddict uses ephemeral keys |
| `GOOGLE_CLIENT_ID` / `SECRET` | — | AuthModule | SSO |
| `MICROSOFT_CLIENT_ID` / `SECRET` | — | AuthModule | SSO |

## PostgreSQL

| Variable | Default |
|----------|---------|
| `POSTGRES_HOST` | postgres |
| `POSTGRES_PORT` | 5432 |
| `POSTGRES_DB` | ashraak |
| `POSTGRES_USER` | ashraak |
| `POSTGRES_PASSWORD` | required |

## Redis

| Variable | Default |
|----------|---------|
| `REDIS_HOST` | redis |
| `REDIS_PORT` | 6379 |
| `REDIS_PASSWORD` | optional |

## MongoDB

| Variable | Default |
|----------|---------|
| `MONGO_HOST` | mongodb |
| `MONGO_PORT` | 27017 |
| `MONGO_DB` | ashraak_audit |
| `MONGO_USER` / `MONGO_PASSWORD` | required in prod |

## RabbitMQ

| Variable | Note |
|----------|------|
| `RABBITMQ_*` | Container only — **API not connected** |

## Frontend (Vite)

| Variable | File | Purpose |
|----------|------|---------|
| `VITE_API_BASE_URL` | `.env.development` | API origin |
| `VITE_API_VERSION` | `.env.development` | `v1` |
| `VITE_APP_NAME` | `.env.development` | UI title |

Production SPA build for Aarvii uses same-origin API calls (`VITE_API_BASE_URL` empty in `.github/workflows/deploy.yml`).

## Caching / Audit providers

| Variable / key | Example | Purpose |
|----------------|---------|---------|
| `Caching__Provider` / `Caching:Provider` | `Redis` or `Memory` | Redis (default) or in-process memory when Redis is unavailable |
| `Audit__Provider` / `Audit:Provider` | `Mongo` or `Null` | Mongo audit store (default) or no-op when Mongo is unavailable |
| `Cors__AllowedOrigins__0` | `https://aarvii.in` | Extra browser origins allowed to call the API (with credentials) |

## Deployment (single company per stack)

| Variable | Example | Read by | Purpose |
|----------|---------|---------|---------|
| `DEPLOYMENT_MODE` | `SingleTenant` | API host | One company per deployment; ignores client tenant hints |
| `DEPLOYMENT_TENANT_ID` | `00000000-0000-0000-0000-000000000001` | API host | Internal tenant GUID for row-level isolation |
| `DEPLOYMENT_ORGANIZATION_NAME` | `Aarvii` | API host | Display name for the deployed company |

These map to `Deployment:Mode`, `Deployment:TenantId`, and `Deployment:OrganizationName` in `appsettings.json`. Users never configure or see tenant IDs.

See [single-company-deployment-freeze-v1.md](../project/single-company-deployment-freeze-v1.md).

---

## Related

- [DOCKER_ENVIRONMENT.md](../../BackEnd/DOCKER_ENVIRONMENT.md)
- [operations/deployment-notes.md](../operations/deployment-notes.md)
