using Ashraak.BuildingBlocks.Infrastructure.Persistence;
using Ashraak.SharedKernel.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Ashraak.Files.Infrastructure.Persistence;

/// <summary>Design-time factory for Files EF Core migrations.</summary>
public sealed class FilesDbContextFactory : IDesignTimeDbContextFactory<FilesDbContext>
{
    public FilesDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<FilesDbContext>();
        optionsBuilder.UseNpgsql(DesignTimePostgres.ResolveConnectionString(), npgsql =>
        {
            npgsql.MigrationsHistoryTable("__ef_migrations_history", "files");
        });

        return new FilesDbContext(optionsBuilder.Options, new DesignTimeTenantContext());
    }

    private sealed class DesignTimeTenantContext : ITenantContext
    {
        public Guid TenantId => Guid.Parse("00000000-0000-0000-0000-000000000001");
        public string TenantSlug => "default";
        public string Plan => "Free";
        public bool IsActive => true;
    }
}
