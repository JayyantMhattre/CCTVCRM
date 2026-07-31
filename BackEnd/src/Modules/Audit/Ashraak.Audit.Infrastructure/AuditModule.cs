using Ashraak.Audit.Application.EventHandlers;
using Ashraak.Audit.Infrastructure.Interceptors;
using Ashraak.Audit.Infrastructure.Repositories;
using Ashraak.Audit.Infrastructure.Services;
using Ashraak.SharedKernel.Contracts.Audit.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using MongoDB.Driver;

namespace Ashraak.Audit.Infrastructure;

/// <summary>
/// DI composition root for the Audit module.
/// Registers either MongoDB persistence (<c>Audit:Provider=Mongo</c>, default) or a
/// no-op provider (<c>Audit:Provider=Null</c>) for hosts without MongoDB.
/// </summary>
public static class AuditModule
{
    /// <summary>Configuration section for audit provider selection.</summary>
    public const string SectionName = "Audit";

    /// <summary>Provider value that persists to MongoDB.</summary>
    public const string ProviderMongo = "Mongo";

    /// <summary>Provider value that discards writes and returns empty reads.</summary>
    public const string ProviderNull = "Null";

    /// <summary>
    /// Returns <see langword="true"/> when configuration selects the no-op audit provider.
    /// </summary>
    /// <param name="configuration">Application configuration.</param>
    public static bool IsNullProvider(IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);
        var provider = configuration[$"{SectionName}:Provider"];
        return string.Equals(provider, ProviderNull, StringComparison.OrdinalIgnoreCase);
    }

    /// <summary>
    /// Registers all Audit module services with the DI container.
    /// </summary>
    /// <param name="services">The service collection to register into.</param>
    /// <param name="configuration">
    /// Application configuration used to read <c>Audit:Provider</c> and
    /// <c>ConnectionStrings:MongoDB</c> when Mongo is selected.
    /// </param>
    /// <returns>The same <paramref name="services"/> for chaining.</returns>
    /// <exception cref="InvalidOperationException">
    /// Thrown when Mongo is selected and the MongoDB connection string is absent.
    /// </exception>
    public static IServiceCollection AddAuditModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(services);
        ArgumentNullException.ThrowIfNull(configuration);

        if (IsNullProvider(configuration))
        {
            services.AddSingleton<IAuditService, NullAuditService>();
            services.AddScoped<Application.Abstractions.IAuditReadService, NullAuditReadService>();
        }
        else
        {
            var connectionString = configuration.GetConnectionString("MongoDB")
                ?? throw new InvalidOperationException(
                    "ConnectionStrings:MongoDB is required when Audit:Provider is Mongo (default).");

            var mongoUrl = new MongoUrl(connectionString);
            var mongoClient = new MongoClient(mongoUrl);
            var database = mongoClient.GetDatabase(mongoUrl.DatabaseName ?? "ashraak_audit");

            services.AddSingleton<IMongoClient>(mongoClient);
            services.AddSingleton(database);

            EnsureIndexes(database);

            services.AddSingleton<IAuditWriteQueue, AuditWriteQueue>();
            services.AddSingleton<IAuditService, AuditRepository>();
            services.AddScoped<Application.Abstractions.IAuditReadService, AuditReadService>();
            services.AddHostedService<AuditMongoWriterHostedService>();
        }

        // Register as generic EF interceptor so feature modules can attach it
        // without directly referencing Audit infrastructure types.
        services.AddSingleton<IInterceptor, AuditEntityChangeInterceptor>();

        services.AddMediatR(cfg =>
            cfg.RegisterServicesFromAssembly(typeof(DomainEventAuditHandler).Assembly));

        return services;
    }

    /// <summary>
    /// Creates MongoDB indexes required for efficient audit log queries.
    /// Safe to call on startup — MongoDB skips creation if indexes already exist.
    /// </summary>
    /// <param name="database">The target MongoDB database.</param>
    private static void EnsureIndexes(IMongoDatabase database)
    {
        var collection = database.GetCollection<Ashraak.Audit.Domain.Entities.AuditEntry>("audit_entries");

        var indexModels = new[]
        {
            new CreateIndexModel<Ashraak.Audit.Domain.Entities.AuditEntry>(
                Builders<Ashraak.Audit.Domain.Entities.AuditEntry>.IndexKeys.Ascending(e => e.TenantId),
                new CreateIndexOptions { Name = "ix_tenant_id" }),
            new CreateIndexModel<Ashraak.Audit.Domain.Entities.AuditEntry>(
                Builders<Ashraak.Audit.Domain.Entities.AuditEntry>.IndexKeys
                    .Ascending(e => e.TenantId)
                    .Descending(e => e.OccurredOnUtc),
                new CreateIndexOptions { Name = "ix_tenant_occurred" }),
        };

        collection.Indexes.CreateMany(indexModels);
    }
}
