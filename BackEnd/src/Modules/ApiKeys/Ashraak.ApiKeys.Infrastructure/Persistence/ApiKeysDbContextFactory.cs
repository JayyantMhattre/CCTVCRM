using Ashraak.BuildingBlocks.Infrastructure.Persistence;
using Ashraak.SharedKernel.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Ashraak.ApiKeys.Infrastructure.Persistence;

/// <summary>Design-time factory for ApiKeys EF Core migrations.</summary>
public sealed class ApiKeysDbContextFactory : IDesignTimeDbContextFactory<ApiKeysDbContext>
{
    public ApiKeysDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<ApiKeysDbContext>();
        optionsBuilder.UseNpgsql(DesignTimePostgres.ResolveConnectionString(), npgsql =>
        {
            npgsql.MigrationsHistoryTable("__ef_migrations_history", "apikeys");
        });

        return new ApiKeysDbContext(optionsBuilder.Options, new DesignTimeTenantContext());
    }

    private sealed class DesignTimeTenantContext : ITenantContext
    {
        public Guid TenantId => Guid.Parse("00000000-0000-0000-0000-000000000001");
        public string TenantSlug => "default";
        public string Plan => "Free";
        public bool IsActive => true;
    }
}
