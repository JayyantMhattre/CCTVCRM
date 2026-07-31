using Ashraak.BuildingBlocks.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Ashraak.Cctv.Service.Infrastructure.Persistence;

/// <summary>Design-time factory for EF Core migrations.</summary>
public sealed class ServiceDbContextFactory : IDesignTimeDbContextFactory<ServiceDbContext>
{
    public ServiceDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<ServiceDbContext>();
        optionsBuilder.UseNpgsql(DesignTimePostgres.ResolveConnectionString(), npgsql =>
        {
            npgsql.MigrationsHistoryTable("__ef_migrations_history", "cctv_service");
        });

        return new ServiceDbContext(optionsBuilder.Options);
    }
}
