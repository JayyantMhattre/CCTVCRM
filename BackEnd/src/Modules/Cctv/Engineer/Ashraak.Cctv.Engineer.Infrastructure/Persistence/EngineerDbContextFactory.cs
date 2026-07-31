using Ashraak.BuildingBlocks.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Ashraak.Cctv.Engineer.Infrastructure.Persistence;

/// <summary>Design-time factory for EF Core migrations.</summary>
public sealed class EngineerDbContextFactory : IDesignTimeDbContextFactory<EngineerDbContext>
{
    public EngineerDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<EngineerDbContext>();
        optionsBuilder.UseNpgsql(DesignTimePostgres.ResolveConnectionString(), npgsql =>
        {
            npgsql.MigrationsHistoryTable("__ef_migrations_history", "cctv_engineer");
        });

        return new EngineerDbContext(optionsBuilder.Options);
    }
}
