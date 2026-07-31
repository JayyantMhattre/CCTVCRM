# Deployment Notes

## Artifacts

| Component | Artifact |
|-----------|----------|
| API | Docker image from `BackEnd/Dockerfile` → `Ashraak.Api.dll` |
| Frontend | Static `FrontEnd/apps/web/dist/` |

---

## Production compose

```bash
cd BackEnd
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

Prod overlay:

- Stricter logging levels
- Resource limits
- Secret placeholders — **must** replace `CHANGE_ME_*`

---

## Required secrets (production)

| Secret | Purpose |
|--------|---------|
| `POSTGRES_PASSWORD` | Database |
| `MONGO_PASSWORD` | Audit DB |
| `REDIS_PASSWORD` | Recommended |
| `RABBITMQ_PASSWORD` | If broker used later |
| `GOOGLE_CLIENT_SECRET` | SSO |
| `MICROSOFT_CLIENT_SECRET` | SSO |

`JWT_SIGNING_KEY_BASE64` — documented but **implement persistent signing before prod**.

---

## Reverse proxy

Place nginx or Traefik in front of API:

- TLS termination
- Route `/api`, `/connect`, `/health`, `/scalar` (disable Scalar in prod)
- Frontend static files on CDN or same proxy

---

## Readiness gates

Only route traffic when:

```
GET /health/ready → 200
```

---

## Frontend deploy

Build with production API URL:

```bash
VITE_API_BASE_URL=https://api.aarvii.in pnpm build
```

Serve `dist/` with cache headers; SPA fallback to `index.html` (IIS `web.config` for SmarterASP).

---

## SmarterASP.NET production (aarvii.in)

Production hosting for Aarvii is **SmarterASP.NET** (Web Deploy), not Docker:

- SPA: `https://aarvii.in`
- API: `https://api.aarvii.in`
- DB: PostgreSQL (EF migrations on every `main` push)

Full secrets, panel setup, and pipeline docs: **[DEPLOYMENT.md](../../DEPLOYMENT.md)** at the repository root.

Docker Compose remains the **local** development path (see below).

---

## Single-company deployment (CCTV / Aarvii)

Each customer gets **one Docker stack** — separate database, domain, and secrets. There is no multi-tenant SaaS signup flow.

Before first deploy, set in `.env`:

| Variable | Purpose |
|----------|---------|
| `DEPLOYMENT_MODE` | `SingleTenant` (default for this product) |
| `DEPLOYMENT_TENANT_ID` | Fixed GUID for the company row in Postgres |
| `DEPLOYMENT_ORGANIZATION_NAME` | Company display name (e.g. `Aarvii`) |

Users sign in with email and password only. The API resolves tenant scope from config — not from the client.

Reference: [single-company-deployment-freeze-v1.md](../project/single-company-deployment-freeze-v1.md)

---

## Deep reference

[DOCKER_ENVIRONMENT.md](../../BackEnd/DOCKER_ENVIRONMENT.md)

---

## Related

- [DEPLOYMENT.md](../../DEPLOYMENT.md) — SmarterASP.NET (aarvii.in) Web Deploy CI/CD
- [environment-variables.md](../getting-started/environment-variables.md)
- [documentation-governance.md](../documentation-governance.md)
