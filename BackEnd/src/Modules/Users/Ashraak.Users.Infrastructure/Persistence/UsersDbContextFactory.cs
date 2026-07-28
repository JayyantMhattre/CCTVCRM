using Ashraak.SharedKernel.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Ashraak.Users.Infrastructure.Persistence;

/// <summary>Design-time factory for Users EF Core migrations.</summary>
public sealed class UsersDbContextFactory : IDesignTimeDbContextFactory<UsersDbContext>
{
    public UsersDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("USERS_MIGRATION_CONNECTION")
            ?? "Host=localhost;Port=5432;Database=ashraak;Username=ashraak;Password=ashraak_dev;Search Path=users";

        var optionsBuilder = new DbContextOptionsBuilder<UsersDbContext>();
        optionsBuilder.UseNpgsql(connectionString, npgsql =>
        {
            npgsql.MigrationsHistoryTable("__ef_migrations_history", "users");
        });

        return new UsersDbContext(optionsBuilder.Options, new DesignTimeTenantContext());
    }

    private sealed class DesignTimeTenantContext : ITenantContext
    {
        public Guid TenantId => Guid.Parse("00000000-0000-0000-0000-000000000001");
        public string TenantSlug => "default";
        public string Plan => "Free";
        public bool IsActive => true;
    }
}
