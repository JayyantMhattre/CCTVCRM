-- =============================================================================
-- SmarterASP / hosted PostgreSQL — schema bootstrap (idempotent)
-- =============================================================================
--
-- Prerequisites:
--   1. Create an empty PostgreSQL database in the SmarterASP control panel
--      (DATABASES → PostgreSQL → Create). You cannot CREATE DATABASE from here
--      on shared hosting; the panel owns database creation.
--   2. Connect as the database user SmarterASP gave you (pgAdmin / psql /
--      Webconnect).
--
-- What this script does:
--   Creates module schemas only. Safe to re-run.
--
-- What this script does NOT do:
--   Does not create application tables. Tables are created by EF Core via
--   scripts/database/apply-migrations.ps1 (GitHub Actions "database" job).
--
-- After this script:
--   1. Set GitHub secret POSTGRES_CONNECTION_STRING (no Search Path).
--   2. Run Deploy SmarterASP (or apply-migrations.ps1 locally against remote).
--   3. Optionally run seed-hosted-tenant.sql once migrations succeed.
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS tenant;
CREATE SCHEMA IF NOT EXISTS users;
CREATE SCHEMA IF NOT EXISTS files;
CREATE SCHEMA IF NOT EXISTS webhooks;
CREATE SCHEMA IF NOT EXISTS apikeys;

CREATE SCHEMA IF NOT EXISTS cctv_lead;
CREATE SCHEMA IF NOT EXISTS cctv_customer;
CREATE SCHEMA IF NOT EXISTS cctv_amc;
CREATE SCHEMA IF NOT EXISTS cctv_service;
CREATE SCHEMA IF NOT EXISTS cctv_ticket;
CREATE SCHEMA IF NOT EXISTS cctv_engineer;
CREATE SCHEMA IF NOT EXISTS cctv_invoice;

-- Shared hosting: your login is usually the schema owner already.
-- Explicit grants keep privileges correct if the panel uses a role model.
GRANT ALL ON SCHEMA auth TO CURRENT_USER;
GRANT ALL ON SCHEMA tenant TO CURRENT_USER;
GRANT ALL ON SCHEMA users TO CURRENT_USER;
GRANT ALL ON SCHEMA files TO CURRENT_USER;
GRANT ALL ON SCHEMA webhooks TO CURRENT_USER;
GRANT ALL ON SCHEMA apikeys TO CURRENT_USER;
GRANT ALL ON SCHEMA cctv_lead TO CURRENT_USER;
GRANT ALL ON SCHEMA cctv_customer TO CURRENT_USER;
GRANT ALL ON SCHEMA cctv_amc TO CURRENT_USER;
GRANT ALL ON SCHEMA cctv_service TO CURRENT_USER;
GRANT ALL ON SCHEMA cctv_ticket TO CURRENT_USER;
GRANT ALL ON SCHEMA cctv_engineer TO CURRENT_USER;
GRANT ALL ON SCHEMA cctv_invoice TO CURRENT_USER;

COMMENT ON SCHEMA auth IS 'Identity + OpenIddict (Auth module)';
COMMENT ON SCHEMA tenant IS 'Company/tenant row (Tenant module)';
COMMENT ON SCHEMA users IS 'User profiles (Users module)';
COMMENT ON SCHEMA files IS 'File metadata (Files module)';
COMMENT ON SCHEMA webhooks IS 'Webhook subscriptions/deliveries';
COMMENT ON SCHEMA apikeys IS 'API keys';
COMMENT ON SCHEMA cctv_lead IS 'CCTV Lead';
COMMENT ON SCHEMA cctv_customer IS 'CCTV Customer / Site / Asset';
COMMENT ON SCHEMA cctv_amc IS 'CCTV AMC';
COMMENT ON SCHEMA cctv_service IS 'CCTV Scheduling / Visits';
COMMENT ON SCHEMA cctv_ticket IS 'CCTV Tickets';
COMMENT ON SCHEMA cctv_engineer IS 'CCTV Engineers';
COMMENT ON SCHEMA cctv_invoice IS 'CCTV Invoices';
