using Ashraak.BuildingBlocks.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Ashraak.Cctv.Lead.Infrastructure.Persistence;

/// <summary>Design-time factory for EF Core migrations.</summary>
public sealed class LeadDbContextFactory : IDesignTimeDbContextFactory<LeadDbContext>
{
    public LeadDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<LeadDbContext>();
        optionsBuilder.UseNpgsql(DesignTimePostgres.ResolveConnectionString(), npgsql =>
        {
            npgsql.MigrationsHistoryTable("__ef_migrations_history", "cctv_lead");
        });

        return new LeadDbContext(optionsBuilder.Options);
    }
}
