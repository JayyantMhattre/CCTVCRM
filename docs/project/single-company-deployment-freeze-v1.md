# Single-Company Deployment Freeze — SC-1

**Project:** Aarvii CCTV AMC Management System (CCTVCRM)  
**Date:** 2026-07-04  
**Status:** **FROZEN** — authoritative product model for V1 and local dev  
**Supersedes (UI/docs only):** SaaS multi-tenant self-service flows in getting-started guides

---

## 1. Decision summary

| Topic | Frozen decision |
|-------|-----------------|
| **Deployment model** | **One company per stack** — separate Docker compose / DB / domain per customer (e.g. Aarvii). |
| **User experience** | Users sign in with **email + password only**. No tenant picker, no tenant ID in UI, no self-signup provisioning. |
| **Internal platform** | `tenant_id` remains in JWT, database, and APIs for row-level isolation — **implementation detail**, not a user concept. |
| **Config source of truth** | `Deployment:Mode=SingleTenant`, `Deployment:TenantId`, `Deployment:OrganizationName` in `.env` / `appsettings.json`. |
| **Multi-tenant SaaS** | **Rejected** for this product (see deferred register **R-05**). `MultiTenant` mode may exist in code for platform extraction only — not productized. |

**Reference:** BRD **AS-01** — Aarvii operates as a single tenant of the platform; CCTV **customers** are business entities inside that company, not SaaS tenants.

---

## 2. Already implemented (backend — no further change required)

| Component | Location | Behaviour |
|-----------|----------|-----------|
| `DeploymentOptions` | `BackEnd/src/Host/Ashraak.Api/Options/` | `SingleTenant` default; config-driven tenant GUID |
| `IDeploymentTenantResolver` | SharedKernel | One tenant per deployment |
| `AuthTenantResolution` | Auth module | Ignores client `tenant_id` in SingleTenant mode |
| Auth login/register | Auth endpoints | Email/password; server resolves tenant |
| Docker / `.env.example` | Root | `DEPLOYMENT_*` variables documented |
| DB bootstrap | `scripts/database/bootstrap-local-db.ps1` | Seeds Aarvii tenant row matching config |

---

## 3. Frozen UI changes (Phase 1 — user-facing)

Users must **never** see “Tenant”, “Tenant ID”, “workspace provisioning”, or SaaS plan/slug concepts.

| Area | Before | After (frozen) |
|------|--------|----------------|
| Sidebar section | **Tenant** | **Company** |
| Nav links | Tenant Profile / Tenant Settings | **Company Profile** / **Company Settings** |
| Dashboard cards | Tenant / Tenant configuration | **Company** / **Company settings** |
| Company Profile page | Shows Tenant ID, Slug, Plan | **Name, Status, Created** only (no ID/slug/plan) |
| Company Settings copy | “tenant administrators” | **company administrators** |
| Session debug (dev) | Tenant ID row | **Removed** |
| User list empty state | “this tenant” | **this company** |
| Portal/Engineer profile | “avatar, tenant, and role” | **account and role** |

**Routes unchanged:** `/tenant/profile`, `/tenant/settings` (internal paths; no user-visible “tenant” in labels).

**Code module names unchanged:** `modules/tenant/*`, `useTenant()` hook — internal only.

---

## 4. Frozen documentation updates (Phase 2)

| Document | Change |
|----------|--------|
| `docs/getting-started/local-development.md` | Remove tenant provisioning + login `tenantId` steps |
| `docs/getting-started/environment-variables.md` | Document `DEPLOYMENT_*` |
| `docs/frontend/auth.md` | Login = email/password only; `tenant_id` claim internal |
| `README.md` | Note CCTV uses single-company deployment (not SaaS signup) |
| `docs/operations/deployment-notes.md` | One stack per customer; set `DEPLOYMENT_ORGANIZATION_NAME` |

**Out of scope (SC-1):** Rewriting all platform module docs (`docs/modules/tenant/README.md` etc.) — they describe Ashraak platform extraction, not Aarvii product UI.

---

## 5. Explicitly out of scope / rejected

| Item | Class | Notes |
|------|-------|-------|
| Multi-tenant self-signup | **Rejected** (R-05) | No `/register` tenant provisioning UX |
| Tenant switcher UI | **Rejected** | One company per deployment |
| Expose `tenant_id` to admins | **Rejected** | Use server config / support tools only |
| Remove tenant module from backend | **Rejected** | Needed for isolation; hidden from product |
| Per-customer branding from `OrganizationName` in all screens | **Deferred** | Config exists; full branding pass later |

---

## 6. Implementation checklist

### Phase 1 — UI relabel & hide SaaS fields ✅ (this release)

- [x] `navigationConfig.ts` — Company nav labels
- [x] `DashboardPage.tsx` — Company cards; remove Tenant ID from dev panel
- [x] `TenantProfilePage.tsx` — Company Profile; hide ID/slug/plan
- [x] `TenantSettingsPage.tsx` — Company Settings copy
- [x] `UserListPage.tsx`, portal/engineer profile copy

### Phase 2 — Docs alignment ✅

- [x] `single-company-deployment-freeze-v1.md` (this document)
- [x] `local-development.md`, `environment-variables.md`, `auth.md`
- [x] `README.md`, `deployment-notes.md`

### Phase 3 — Optional enhancements (not frozen for V1)

- [ ] Use `VITE_APP_NAME` / `Deployment:OrganizationName` in page titles
- [ ] Route aliases `/company/profile` → `/tenant/profile`
- [ ] Disable `POST /api/v1/tenants` provision in SingleTenant mode (API guard)

---

## 7. Local dev credentials (unchanged)

| Field | Value |
|-------|-------|
| URL | http://localhost:3000/login |
| Email | `admin@test.local` |
| Password | `Admin123!` |
| Server tenant (internal) | `00000000-0000-0000-0000-000000000001` (Aarvii) |

---

## 8. Sign-off

This freeze is **binding for V1 product UX**. Changes require a new freeze revision (SC-2) and change request.

**Frozen by:** Engineering (2026-07-04)  
**Applies to:** FrontEnd user-visible strings, getting-started docs, deployment config narrative
