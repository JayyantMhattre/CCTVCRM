# Required configuration

## Connection strings (all environments)

| Key | Purpose | Required when |
|-----|---------|---------------|
| `ConnectionStrings:DefaultConnection` | PostgreSQL default | Always |
| `ConnectionStrings:Auth` | Auth schema | Always |
| `ConnectionStrings:Tenant` | Tenant schema | Always |
| `ConnectionStrings:Users` | Users schema | Always |
| `ConnectionStrings:Redis` | Cache + rate limits | `Caching:Provider=Redis` (default in Development) |
| `ConnectionStrings:MongoDB` | Audit store | `Audit:Provider=Mongo` (default in Development) |

## Optional providers (SmarterASP without Redis/Mongo)

| Key | Values | Notes |
|-----|--------|-------|
| `Caching:Provider` | `Redis` (default) \| `Memory` | Production on SmarterASP uses `Memory` |
| `Audit:Provider` | `Mongo` (default) \| `Null` | Production on SmarterASP uses `Null` (no audit persistence) |
| `Cors:AllowedOrigins` | URL list | Production: `https://aarvii.in`, `https://www.aarvii.in` |
| `Seq:Url` | Seq server URL | Optional; omit or empty to skip Seq sink |

## Application sections

| Section | Required keys |
|---------|---------------|
| `Outbox` | `PollInterval`, `BatchSize` (> 0) |
| `Notifications` | `Provider`, `TemplatesPath` |

## Production-only

| Key | Purpose |
|-----|---------|
| `Authentication:Jwt:SigningKey` or `OpenIddict:SigningKey` | Stable token signing (not ephemeral dev keys) |

Inject via environment variables on the host — see [getting-started/environment-variables.md](../../getting-started/environment-variables.md) and root [DEPLOYMENT.md](../../../DEPLOYMENT.md) for SmarterASP.
