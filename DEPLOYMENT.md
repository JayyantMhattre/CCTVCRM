# SmarterASP.NET Deployment (aarvii.in)

Automated CI/CD for the CCTVCRM / Aarvii stack on **SmarterASP.NET** (Windows/IIS).  
Docker Compose remains available for **local development only** — production for this product is SmarterASP.

| Surface | URL |
|---------|-----|
| Public website + login panel (React SPA) | `https://aarvii.in` (also `https://www.aarvii.in`) |
| .NET API | `https://api.aarvii.in` |
| Database | PostgreSQL on SmarterASP |

Routes are unchanged: public site at `/`, login at `/login`, authenticated shell at `/dashboard` and existing panel paths.

---

## Pipeline overview

Workflow: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

On every push to `main` / `master` (or manual **workflow_dispatch**):

1. **database** — runs `scripts/database/apply-migrations.ps1` against hosted PostgreSQL (EF Core, idempotent).
2. **backend** — `dotnet publish` Release → Web Deploy (MSDeploy port **8172**) to the API site.
3. **frontend** — `pnpm build` with `VITE_API_BASE_URL=https://api.aarvii.in` → Web Deploy to the SPA site (includes IIS `web.config` SPA fallback).

Method: [SmarterASP GitHub Actions + Web Deploy (KB a2275)](https://www.smarterasp.net/support/kb/a2275/how-to-use-github-actions-to-auto-publish-your-website-file-to-our-server_.aspx).

---

## One-time SmarterASP control panel setup

### Sites and DNS

1. Create (or assign) two IIS sites / host bindings:
   - **SPA:** `aarvii.in` and `www.aarvii.in`
   - **API:** `api.aarvii.in`
2. Point DNS A/CNAME records for those hosts to your SmarterASP endpoints.
3. Enable HTTPS (SmarterASP SSL / Let’s Encrypt as offered on your plan).

### Web Deploy

For **each** site (SPA and API):

1. Control Panel → **Publish** / Web Deploy connection info.
2. Note:
   - Site name (e.g. `username-001-site1`)
   - Computer name URL: `https://winXXXX.site4now.net:8172/MsDeploy.axd?site=...`
   - Username / password
3. Confirm outbound GitHub Actions can reach port **8172** (SmarterASP Web Deploy).

### PostgreSQL

1. Create a PostgreSQL database in the control panel.
2. Allow remote connections if the GitHub runner will migrate over the public host (or use the host SmarterASP documents for remote Pg).
3. Create schemas as required by modules (`auth`, `tenant`, `users`, CCTV schemas, etc.) — `scripts/database/bootstrap-local-db.ps1` is the local reference; on first hosted deploy ensure the DB user can create schemas or pre-create them.

### API application settings (IIS / panel env vars)

Set these on the **API** site (not in GitHub, not committed). Use `__` for nested keys:

| Variable | Notes |
|----------|--------|
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ConnectionStrings__DefaultConnection` | Hosted Postgres |
| `ConnectionStrings__Auth` | Same DB + `Search Path=auth` |
| `ConnectionStrings__Tenant` | `Search Path=tenant` |
| `ConnectionStrings__Users` | `Search Path=users` |
| `ConnectionStrings__Files` / `Webhooks` / `ApiKeys` / CCTV module strings | Match schemas used by modules |
| `Authentication__Jwt__SigningKey` or `OpenIddict__SigningKey` | **Required** in Production (stable key) |
| `Deployment__Mode` | `SingleTenant` |
| `Deployment__TenantId` | Fixed company GUID |
| `Deployment__OrganizationName` | e.g. `Aarvii` |
| `Notifications__Provider` | e.g. `smtp` |
| `Notifications__TemplatesPath` | `Templates` (published with the API) |

**Baked into `appsettings.Production.json` (no Redis/Mongo on this plan):**

- `Caching:Provider` = `Memory`
- `Audit:Provider` = `Null`
- `Cors:AllowedOrigins` = `https://aarvii.in`, `https://www.aarvii.in`
- `Seq:Url` empty (optional later via `Seq__Url`)

To re-enable Redis or Mongo later: set `Caching__Provider=Redis` + `ConnectionStrings__Redis`, and/or `Audit__Provider=Mongo` + `ConnectionStrings__MongoDB`.

### SPA site

- Document root receives Vite `dist/` (including `web.config` for SPA fallback).
- No Node runtime required on the server — static files only.
- URL Rewrite module must be available (standard on SmarterASP).

---

## GitHub Secrets

Repo → **Settings → Secrets and variables → Actions**.

| Secret | Used by | Description |
|--------|---------|-------------|
| `POSTGRES_CONNECTION_STRING` | database job | Base Npgsql string **without** per-module `Search Path` (the script appends it). Example: `Host=...;Port=5432;Database=...;Username=...;Password=...` |
| `SMARTERASP_API_WEBSITE_NAME` | backend | Web Deploy site name for `api.aarvii.in` |
| `SMARTERASP_API_COMPUTER_NAME` | backend | `https://winXXXX.site4now.net:8172/MsDeploy.axd?site=...` |
| `SMARTERASP_API_USERNAME` | backend | Web Deploy username |
| `SMARTERASP_API_PASSWORD` | backend | Web Deploy password |
| `SMARTERASP_FE_WEBSITE_NAME` | frontend | Web Deploy site name for `aarvii.in` |
| `SMARTERASP_FE_COMPUTER_NAME` | frontend | MSDeploy URL for SPA site |
| `SMARTERASP_FE_USERNAME` | frontend | Web Deploy username |
| `SMARTERASP_FE_PASSWORD` | frontend | Web Deploy password |

Never commit these values. Do not put production passwords in `appsettings.*.json`.

---

## Trigger and monitor

1. Push to `main` (or run **Actions → Deploy SmarterASP → Run workflow**).
2. Open the workflow run: confirm **database** → **backend**, and **frontend** (frontend runs in parallel with database).
3. Smoke test:
   - `https://api.aarvii.in/health/live`
   - `https://api.aarvii.in/health/ready` (Postgres + platform checks; Redis/Mongo skipped when Memory/Null providers)
   - `https://aarvii.in/` (public home)
   - `https://aarvii.in/login` → API calls to `https://api.aarvii.in`

---

## Database change rule

All schema changes **must** ship as EF Core migrations under the owning module’s `Infrastructure/Migrations` folder and remain applyable via `scripts/database/apply-migrations.ps1`.  

Do **not** add one-off destructive SQL deploy scripts for production. See Cursor rule `.cursor/rules/database-migrations.mdc`.

---

## Related

- [docs/operations/deployment-notes.md](docs/operations/deployment-notes.md) — Docker/local artifact notes
- [docs/getting-started/environment-variables.md](docs/getting-started/environment-variables.md)
- [docs/project/single-company-deployment-freeze-v1.md](docs/project/single-company-deployment-freeze-v1.md)
- [scripts/database/apply-migrations.ps1](scripts/database/apply-migrations.ps1)
