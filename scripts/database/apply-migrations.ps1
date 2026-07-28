# Apply EF Core migrations for all modules with migration folders.
# Run from repository root after PostgreSQL is healthy.
#
# Prerequisites:
#   - .NET SDK 10 (see BackEnd/global.json)
#   - PostgreSQL reachable at localhost:5432 (or POSTGRES_PORT from .env)
#
# Usage:
#   .\scripts\database\apply-migrations.ps1
#   .\scripts\database\apply-migrations.ps1 -ConnectionString "Host=localhost;..."

param(
    [string]$ConnectionString = "Host=localhost;Port=5432;Database=ashraak;Username=ashraak;Password=ashraak_dev"
)

$ErrorActionPreference = "Stop"
$BackendRoot = Join-Path $PSScriptRoot "..\..\BackEnd"
$StartupProject = Join-Path $BackendRoot "src\Host\Ashraak.Api\Ashraak.Api.csproj"

$MigrationProjects = @(
    @{ Project = "src\Modules\Tenant\Ashraak.Tenant.Infrastructure\Ashraak.Tenant.Infrastructure.csproj"; SearchPath = "tenant" },
    @{ Project = "src\Modules\Auth\Ashraak.Auth.Infrastructure\Ashraak.Auth.Infrastructure.csproj"; SearchPath = "auth" },
    @{ Project = "src\Modules\Users\Ashraak.Users.Infrastructure\Ashraak.Users.Infrastructure.csproj"; SearchPath = "users" },
    @{ Project = "src\Modules\Cctv\Lead\Ashraak.Cctv.Lead.Infrastructure\Ashraak.Cctv.Lead.Infrastructure.csproj"; SearchPath = "cctv_lead" },
    @{ Project = "src\Modules\Cctv\Customer\Ashraak.Cctv.Customer.Infrastructure\Ashraak.Cctv.Customer.Infrastructure.csproj"; SearchPath = "cctv_customer" },
    @{ Project = "src\Modules\Cctv\Amc\Ashraak.Cctv.Amc.Infrastructure\Ashraak.Cctv.Amc.Infrastructure.csproj"; SearchPath = "cctv_amc" },
    @{ Project = "src\Modules\Cctv\Service\Ashraak.Cctv.Service.Infrastructure\Ashraak.Cctv.Service.Infrastructure.csproj"; SearchPath = "cctv_service" },
    @{ Project = "src\Modules\Cctv\Engineer\Ashraak.Cctv.Engineer.Infrastructure\Ashraak.Cctv.Engineer.Infrastructure.csproj"; SearchPath = "cctv_engineer" },
    @{ Project = "src\Modules\Cctv\Ticket\Ashraak.Cctv.Ticket.Infrastructure\Ashraak.Cctv.Ticket.Infrastructure.csproj"; SearchPath = "cctv_ticket" },
    @{ Project = "src\Modules\Cctv\Invoice\Ashraak.Cctv.Invoice.Infrastructure\Ashraak.Cctv.Invoice.Infrastructure.csproj"; SearchPath = "cctv_invoice" }
)

Push-Location $BackendRoot
try {
    foreach ($entry in $MigrationProjects) {
        $projectPath = Join-Path $BackendRoot $entry.Project
        $moduleConnection = if ($entry.SearchPath) {
            "$ConnectionString;Search Path=$($entry.SearchPath)"
        } else {
            $ConnectionString
        }
        Write-Host "Applying migrations: $($entry.Project)" -ForegroundColor Cyan
        dotnet ef database update `
            --project $projectPath `
            --startup-project $StartupProject `
            --connection $moduleConnection
        if ($LASTEXITCODE -ne 0) {
            throw "Migration failed for $($entry.Project)"
        }
    }
    Write-Host "All migrations applied successfully." -ForegroundColor Green
}
finally {
    Pop-Location
}
