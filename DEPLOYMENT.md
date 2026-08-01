# SmarterASP.NET Deployment (single site — aarvii.in)

Automated CI/CD for the CCTVCRM / Aarvii stack on **SmarterASP.NET** (Windows/IIS).  
Docker Compose remains available for **local development only**.

| Surface | URL |
|---------|-----|
| Public website + login panel + API | **One site:** `https://aarvii.in` (also `https://www.aarvii.in`) |
| Database | PostgreSQL on SmarterASP |

The .NET API **hosts** the React SPA from `wwwroot`. Browser calls use same-origin paths (`/api/v1/…`, `/connect/…`).  
Routes unchanged: `/`, `/login`, `/dashboard`, etc.

---

## Pipeline overview

Workflow: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

On every push to `main` / `master` (or **workflow_dispatch**):

1. **database** — `scripts/database/apply-migrations.ps1` against hosted PostgreSQL.
2. **site** — `pnpm build` → copy `dist` into API `wwwroot` → **self-contained** `dotnet publish -r win-x86` → **one** Web Deploy to your only site.

Publish mode follows [SmarterASP KB a2211](https://www.smarterasp.net/support/kb/a2211/core-to-core-converting-a-framework-dependent-app-to-self-contained-in-visual-studio-2022.aspx): **Deployment Mode = Self-Contained**, **Target Runtime = win-x86** (bundles the .NET runtime; workstation GC to reduce memory).

Method: [SmarterASP GitHub Actions + Web Deploy (KB a2275)](https://www.smarterasp.net/support/kb/a2275/how-to-use-github-actions-to-auto-publish-your-website-file-to-our-server_.aspx).

---

## One-time SmarterASP setup

### Site and DNS

1. Use your existing site (`aarviient-001-site1` → `aarvii.in` / `www.aarvii.in`).
2. Enable HTTPS.
3. Set the site application pool / ASP.NET Core handler as required for a **self-contained** app (runtime is bundled in the publish output — you do not need the shared .NET 10 framework installed on the server).

### Web Deploy (VS Webdeploy dialog)

From **VS Webdeploy** (status ON), copy into GitHub Secrets:

| Dialog field | GitHub Secret |
|--------------|---------------|
| Site name `aarviient-001-site1` | `SMARTERASP_WEBSITE_NAME` |
| Service URL `https://win8123.site4now.net:8172/MsDeploy.axd?site=aarviient-001-site1` | `SMARTERASP_COMPUTER_NAME` |
| Username `aarviient-001` | `SMARTERASP_USERNAME` |
| Password (Modify) | `SMARTERASP_PASSWORD` |

### PostgreSQL (required before `POSTGRES_CONNECTION_STRING`)

**Yes — create the database in SmarterASP first.** The GitHub secret only points at an existing DB; it does not create one.

1. Control panel → **DATABASES** → **PostgreSQL** → **Create** database (name/user/password are assigned by the panel).
2. Open **Connection String Examples** / pgAdmin / Webconnect and note host, port, database, username, password.
3. Enable **remote connect** if the panel offers it (needed so GitHub Actions can run migrations).
4. Run schema bootstrap once (creates empty module schemas only):

   File: [`scripts/database/init-hosted-schemas.sql`](scripts/database/init-hosted-schemas.sql)

   Run it in pgAdmin / Webconnect against your new database.

5. Set GitHub secret `POSTGRES_CONNECTION_STRING` (Npgsql format, **no** `Search Path`):

   ```text
   Host=YOUR_PG_HOST;Port=6432;Database=YOUR_DB;Username=YOUR_USER;Password=YOUR_PASSWORD;Pooling=false;
   ```

   **Important (SmarterASP):** Port `6432` is typically PgBouncer. Do **not** put `Search Path=...` on the connection string. Modules use EF `HasDefaultSchema` instead.

6. Deploy workflow **database** job runs EF migrations and creates **all tables**.
7. After first successful migration, optionally run [`scripts/database/seed-hosted-tenant.sql`](scripts/database/seed-hosted-tenant.sql) once (Aarvii company row).
8. Enable **SSL / HTTPS** for `aarvii.in` in SmarterASP (SSL Manager / Let's Encrypt). Always open `https://aarvii.in` — plain HTTP shows “Not secure” and breaks some browser APIs.

**Do not** hand-write a full table DDL dump. Tables must come from EF migrations (`apply-migrations.ps1`) so they stay in sync with the app.

### Application settings (Environment Variables on this site)

| Variable | Notes |
|----------|--------|
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ConnectionStrings__DefaultConnection` | **Only** Postgres connection string needed (no Search Path) |
| `Authentication__Jwt__SigningKey` or `OpenIddict__SigningKey` | **Required** in Production |
| `Notifications__Provider` | e.g. `smtp` or `console` |
| `Notifications__TemplatesPath` | `Templates` |

**Not required in Pool Manager:** `Deployment__Mode` / `Deployment__TenantId` / `Deployment__OrganizationName` — baked into `appsettings.Production.json` for Aarvii (one company, one DB).  
`Deployment:TenantId` is only this company’s fixed internal GUID in the database (column name “tenant”), **not** multi-tenant SaaS. New clients get a **new site + new database**, not a second tenant on this DB.

Google/Microsoft SSO is **optional**. Only set `Authentication__Google__ClientId` / `ClientSecret` (and Microsoft equivalents) if you use SSO; leave them unset otherwise.

Do **not** set `ConnectionStrings__Auth` / `__Tenant` / `__Users` / etc. — only `DefaultConnection`.

### Fix HTTP 500.30 (app failed to start)

That error means the process crashed during startup. Most common on this site:

1. Missing **`Authentication__Jwt__SigningKey`** (required when `ASPNETCORE_ENVIRONMENT=Production`).
2. Missing / wrong **`ConnectionStrings__DefaultConnection`** (must have **no** `Search Path`).
3. Site **.NET Core Mode** not set for ASP.NET Core.
4. Missing module tables (e.g. webhooks) — ensure the latest deploy ran `apply-migrations.ps1` (includes Files, Webhooks, ApiKeys, and CCTV).

**Check now (ADVANCE → Pool Manager → Environment Variables):**

| Name | Example |
|------|---------|
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ConnectionStrings__DefaultConnection` | `Host=PG8001.site4now.net;Port=6432;Database=...;Username=...;Password=...;Pooling=false;` |
| `Authentication__Jwt__SigningKey` | long random string (64+ chars) |
| `Notifications__Provider` | `console` |
| `Notifications__TemplatesPath` | `Templates` |

Then recycle the app pool / restart the site.

If **Deploy SmarterASP** fails with `ERROR_FILE_IN_USE` on `Ashraak.Api.dll`: recycle the pool in SmarterASP, then **Re-run** the failed workflow (or push again). The workflow places `app_offline.htm` and retries Web Deploy.

**Read the real exception:** after the next deploy, open **FILES** → `logs\stdout_*.log` (stdout logging is enabled in `web.config`).

On the site menu, turn **Detail Error** **ON** temporarily for clearer IIS messages.

**Baked into `appsettings.Production.json`:**

- `Caching:Provider` = `Memory`
- `Audit:Provider` = `Null`
- `Cors:AllowedOrigins` = `https://aarvii.in`, `https://www.aarvii.in`
- `AllowedHosts` = `aarvii.in;www.aarvii.in`
- `Seq:Url` empty

---

## GitHub Secrets

| Secret | Description |
|--------|-------------|
| `POSTGRES_CONNECTION_STRING` | Base Npgsql string without per-module `Search Path` |
| `SMARTERASP_WEBSITE_NAME` | e.g. `aarviient-001-site1` |
| `SMARTERASP_COMPUTER_NAME` | Full MSDeploy URL including `?site=…` |
| `SMARTERASP_USERNAME` | e.g. `aarviient-001` |
| `SMARTERASP_PASSWORD` | Web Deploy password |

If you already created `SMARTERASP_FE_*` secrets, rename/recreate them to the names above (single set only — no API site secrets).

---

## Trigger and monitor

1. Push to `main` or **Actions → Deploy SmarterASP → Run workflow**.
2. Confirm **database** then **site** succeed.
3. Smoke test:
   - `https://aarvii.in/health/live`
   - `https://aarvii.in/health/ready`
   - `https://aarvii.in/`
   - `https://aarvii.in/login`

---

## Database change rule

All schema changes ship as EF Core migrations and are applied via `scripts/database/apply-migrations.ps1`.  
See `.cursor/rules/database-migrations.mdc`.

---

## Related

- [docs/operations/deployment-notes.md](docs/operations/deployment-notes.md)
- [docs/getting-started/environment-variables.md](docs/getting-started/environment-variables.md)
- [scripts/database/apply-migrations.ps1](scripts/database/apply-migrations.ps1)
