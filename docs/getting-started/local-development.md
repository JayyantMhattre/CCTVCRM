# Local Development

End-to-end workflow for full-stack development.

> **Single-company deployment:** This product runs as **one company per stack**. Users sign in with email and password only — no tenant picker or provisioning step. See [single-company-deployment-freeze-v1.md](../project/single-company-deployment-freeze-v1.md).

## 1. Start the full stack (Docker — recommended)

From the repository root:

```bash
Copy-Item .env.example .env
docker compose up -d
```

| Service | URL |
|---------|-----|
| Web | http://localhost:3000 |
| API | http://localhost:8080 |
| Scalar API docs | http://localhost:8080/scalar/v1 |
| Seq logs | http://localhost:5341 |

## 2. Sign in

Open http://localhost:3000/login and use the seeded admin account:

| Field | Value |
|-------|-------|
| Email | `admin@test.local` |
| Password | `Admin123!` |

The server resolves the company tenant from `DEPLOYMENT_TENANT_ID` in `.env` — users never enter a tenant ID.

## 3. Alternative: run API and frontend outside Docker

### Infrastructure only

```bash
cd BackEnd
Copy-Item .env.example .env
docker compose up -d postgres redis mongodb seq
```

### API

```bash
dotnet run --project BackEnd/src/Host/Ashraak.Api
```

Verify: `curl http://localhost:8080/health/ready`

### Frontend

```bash
cd FrontEnd
pnpm install
pnpm dev
```

Open http://localhost:3000

## 4. First-time database bootstrap

If Postgres is empty, run the bootstrap script (seeds the Aarvii company tenant and admin user):

```powershell
.\scripts\database\bootstrap-local-db.ps1
```

## 5. Observability during dev

| Tool | URL |
|------|-----|
| Scalar API | http://localhost:8080/scalar/v1 |
| Seq logs | http://localhost:5341 |

## Port summary

| Process | Port |
|---------|------|
| API (Docker) | 8080 |
| Vite | 3000 |
| Postgres | 5432 |
| Redis | 6379 |
| Mongo | 27017 |

## Module toggle

To disable Audit or other modules, edit `ModuleExtensions.cs` — see [DEVELOPER_GUIDE.md](../../DEVELOPER_GUIDE.md) §4.

## Related

- [debugging-guide.md](./debugging-guide.md)
- [environment-variables.md](./environment-variables.md)
- [single-company-deployment-freeze-v1.md](../project/single-company-deployment-freeze-v1.md)
- [Documentation governance](../documentation-governance.md)
