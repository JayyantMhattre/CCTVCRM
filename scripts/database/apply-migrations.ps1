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

Push-Location $BackendRoot
try {
    foreach ($entry in $MigrationProjects) {
        $projectPath = Join-Path $BackendRoot $entry.Project
        Write-Host "Applying migrations: $($entry.Project) (schema=$($entry.Schema))" -ForegroundColor Cyan
        # Same base connection for all modules — schema comes from EF model / history table.
        dotnet ef database update `
            --project $projectPath `
            --startup-project $StartupProject `
            --connection $ConnectionString
        if ($LASTEXITCODE -ne 0) {
            throw "Migration failed for $($entry.Project)"
        }
    }
    Write-Host "All migrations applied successfully." -ForegroundColor Green
}
finally {
    Pop-Location
}
