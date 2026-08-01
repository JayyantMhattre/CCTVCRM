# Apply EF Core migrations for all modules with migration folders.
# Run from repository root after PostgreSQL is healthy.
#
# Prerequisites:
#   - .NET SDK 10 (see BackEnd/global.json)
#   - PostgreSQL reachable (local Docker or hosted)
#
# Usage:
#   .\scripts\database\apply-migrations.ps1
#   .\scripts\database\apply-migrations.ps1 -ConnectionString "Host=localhost;..."
#
# Modules with no Migrations folder, no migration files, or no pending
# migrations against the target database are skipped (idempotent / no-op).
#
# SmarterASP / PgBouncer (port 6432): do NOT put "Search Path=..." on the connection
# string — the pooler rejects it (08P01 unsupported startup parameter: search_path).
# Schemas are applied via HasDefaultSchema + MigrationsHistoryTable in each module.
# Use one connection string only (ConnectionStrings:DefaultConnection).

param(
    [string]$ConnectionString = "Host=localhost;Port=5432;Database=ashraak;Username=ashraak;Password=ashraak_dev"
)

$ErrorActionPreference = "Stop"
$BackendRoot = Join-Path $PSScriptRoot "..\..\BackEnd"
$StartupProject = Join-Path $BackendRoot "src\Host\Ashraak.Api\Ashraak.Api.csproj"

# Strip Search Path if present (PgBouncer / SmarterASP port 6432 incompatible).
$ConnectionString = [regex]::Replace(
    $ConnectionString,
    ";?\s*Search Path\s*=\s*[^;]*",
    "",
    [System.Text.RegularExpressions.RegexOptions]::IgnoreCase).TrimEnd(';')

$MigrationProjects = @(
    @{ Project = "src\Modules\Tenant\Ashraak.Tenant.Infrastructure\Ashraak.Tenant.Infrastructure.csproj"; Schema = "tenant" },
    @{ Project = "src\Modules\Auth\Ashraak.Auth.Infrastructure\Ashraak.Auth.Infrastructure.csproj"; Schema = "auth" },
    @{ Project = "src\Modules\Users\Ashraak.Users.Infrastructure\Ashraak.Users.Infrastructure.csproj"; Schema = "users" },
    @{ Project = "src\Modules\Files\Ashraak.Files.Infrastructure\Ashraak.Files.Infrastructure.csproj"; Schema = "files" },
    @{ Project = "src\Modules\Webhooks\Ashraak.Webhooks.Infrastructure\Ashraak.Webhooks.Infrastructure.csproj"; Schema = "webhooks" },
    @{ Project = "src\Modules\ApiKeys\Ashraak.ApiKeys.Infrastructure\Ashraak.ApiKeys.Infrastructure.csproj"; Schema = "apikeys" },
    @{ Project = "src\Modules\Cctv\Lead\Ashraak.Cctv.Lead.Infrastructure\Ashraak.Cctv.Lead.Infrastructure.csproj"; Schema = "cctv_lead" },
    @{ Project = "src\Modules\Cctv\Customer\Ashraak.Cctv.Customer.Infrastructure\Ashraak.Cctv.Customer.Infrastructure.csproj"; Schema = "cctv_customer" },
    @{ Project = "src\Modules\Cctv\Amc\Ashraak.Cctv.Amc.Infrastructure\Ashraak.Cctv.Amc.Infrastructure.csproj"; Schema = "cctv_amc" },
    @{ Project = "src\Modules\Cctv\Service\Ashraak.Cctv.Service.Infrastructure\Ashraak.Cctv.Service.Infrastructure.csproj"; Schema = "cctv_service" },
    @{ Project = "src\Modules\Cctv\Engineer\Ashraak.Cctv.Engineer.Infrastructure\Ashraak.Cctv.Engineer.Infrastructure.csproj"; Schema = "cctv_engineer" },
    @{ Project = "src\Modules\Cctv\Ticket\Ashraak.Cctv.Ticket.Infrastructure\Ashraak.Cctv.Ticket.Infrastructure.csproj"; Schema = "cctv_ticket" },
    @{ Project = "src\Modules\Cctv\Invoice\Ashraak.Cctv.Invoice.Infrastructure\Ashraak.Cctv.Invoice.Infrastructure.csproj"; Schema = "cctv_invoice" }
)

function Test-HasMigrationFiles {
    param([string]$ProjectFile)
    $migrationsDir = Join-Path (Split-Path -Parent $ProjectFile) "Migrations"
    if (-not (Test-Path $migrationsDir)) {
        return $false
    }
    $files = Get-ChildItem -Path $migrationsDir -Filter "*.cs" -File -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -notmatch '(Designer|ModelSnapshot)\.cs$' }
    return ($null -ne $files -and @($files).Count -gt 0)
}

function Test-HasPendingMigrations {
    param(
        [string]$ProjectFile,
        [string]$Startup,
        [string]$Conn
    )
    $raw = & dotnet ef migrations list `
        --project $ProjectFile `
        --startup-project $Startup `
        --connection $Conn `
        2>&1
    if ($LASTEXITCODE -ne 0) {
        # List failed — let database update surface the real error.
        return $true
    }

    $lines = @($raw | ForEach-Object { "$_" } | Where-Object { $_ -match '^\d{14}_' })
    if ($lines.Count -eq 0) {
        return $false
    }

    $pending = @($lines | Where-Object { $_ -match '\(Pending\)' })
    $applied = @($lines | Where-Object { $_ -match '\(Applied\)' })

    if ($pending.Count -gt 0) {
        return $true
    }

    # Tooling reported Applied markers and no Pending → already up to date.
    if ($applied.Count -gt 0) {
        return $false
    }

    # No status markers (older ef tools) → run update for safety.
    return $true
}

Push-Location $BackendRoot
$appliedCount = 0
$skippedCount = 0
try {
    foreach ($entry in $MigrationProjects) {
        $projectPath = Join-Path $BackendRoot $entry.Project
        if (-not (Test-Path $projectPath)) {
            Write-Host "Skip $($entry.Schema): project not found ($($entry.Project))" -ForegroundColor Yellow
            $skippedCount++
            continue
        }

        if (-not (Test-HasMigrationFiles -ProjectFile $projectPath)) {
            Write-Host "Skip $($entry.Schema): no EF migration files present" -ForegroundColor Yellow
            $skippedCount++
            continue
        }

        Write-Host "Checking migrations: $($entry.Project) (schema=$($entry.Schema))" -ForegroundColor Cyan
        if (-not (Test-HasPendingMigrations -ProjectFile $projectPath -Startup $StartupProject -Conn $ConnectionString)) {
            Write-Host "Skip $($entry.Schema): no pending database changes" -ForegroundColor DarkGray
            $skippedCount++
            continue
        }

        Write-Host "Applying pending migrations: schema=$($entry.Schema)" -ForegroundColor Cyan
        dotnet ef database update `
            --project $projectPath `
            --startup-project $StartupProject `
            --connection $ConnectionString
        if ($LASTEXITCODE -ne 0) {
            throw "Migration failed for $($entry.Project)"
        }
        $appliedCount++
    }

    Write-Host "Migrations finished. Applied=$appliedCount Skipped=$skippedCount" -ForegroundColor Green
}
finally {
    Pop-Location
}
