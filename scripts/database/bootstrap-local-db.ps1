# Bootstrap local PostgreSQL for development/testing.
# Run from repository root after `docker compose up -d postgres`.
#
# Usage:
#   .\scripts\database\bootstrap-local-db.ps1
#   .\scripts\database\bootstrap-local-db.ps1 -SkipSeed

param(
    [string]$ConnectionString = "Host=localhost;Port=5432;Database=ashraak;Username=ashraak;Password=ashraak_dev",
    [switch]$SkipSeed
)

$ErrorActionPreference = "Stop"
$RepoRoot = Join-Path $PSScriptRoot "..\.."

Write-Host "Waiting for PostgreSQL..." -ForegroundColor Cyan
docker compose -f (Join-Path $RepoRoot "docker-compose.yml") exec -T postgres pg_isready -U ashraak -d ashraak | Out-Null

Write-Host "Applying EF Core migrations..." -ForegroundColor Cyan
& (Join-Path $PSScriptRoot "apply-migrations.ps1") -ConnectionString $ConnectionString

Write-Host "Ensuring deployment tenant (Aarvii)..." -ForegroundColor Cyan
$tenantSql = @"
INSERT INTO tenant.tenants (
    id, name, slug, plan, status,
    settings_locale, settings_timezone, settings_password_min_length, settings_require_mfa, settings_session_timeout_minutes,
    subscription_plan, subscription_seat_limit, subscription_storage_limit_gb,
    created_on_utc, updated_on_utc
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Aarvii', 'aarvii', 'Free', 'Active',
    'en-US', 'UTC', 8, false, 60,
    'Free', 50, 10,
    NOW(), NOW()
) ON CONFLICT (id) DO NOTHING;
"@
$tenantSql | docker compose exec -T postgres psql -U ashraak -d ashraak | Out-Null

if (-not $SkipSeed) {
    Write-Host "Loading CCTV smoke-test data..." -ForegroundColor Cyan
    & (Join-Path $PSScriptRoot "run-seed.ps1")
}

Write-Host "Local database bootstrap complete." -ForegroundColor Green
Write-Host "Register an admin at http://localhost:3000/register (email + password only after API rebuild)." -ForegroundColor Yellow
