using Ashraak.Caching.Abstractions;
using Ashraak.Caching.Redis.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using StackExchange.Redis;

namespace Ashraak.Caching.Redis;

/// <summary>
/// DI registration entry point for the Caching module.
/// Wires either Redis (<c>Caching:Provider=Redis</c>, default) or in-process memory
/// (<c>Caching:Provider=Memory</c>), plus session and invalidation facades.
/// </summary>
/// <remarks>
/// Called once from <c>Ashraak.Api.Program</c> before any module that
/// depends on <see cref="ICacheService"/> is registered.
/// </remarks>
public static class CachingModule
{
    /// <summary>Configuration section for caching provider selection.</summary>
    public const string SectionName = "Caching";

    /// <summary>Provider value that uses Redis (<c>ConnectionStrings:Redis</c> required).</summary>
    public const string ProviderRedis = "Redis";

    /// <summary>Provider value that uses in-process memory only (no Redis).</summary>
    public const string ProviderMemory = "Memory";

    /// <summary>
    /// Returns <see langword="true"/> when configuration selects the in-process memory provider.
    /// </summary>
    /// <param name="configuration">Application configuration.</param>
    public static bool IsMemoryProvider(IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);
        var provider = configuration[$"{SectionName}:Provider"];
        return string.Equals(provider, ProviderMemory, StringComparison.OrdinalIgnoreCase);
    }

    /// <summary>
    /// Registers all Caching module services into the DI container.
    /// </summary>
    /// <param name="services">The service collection to register into.</param>
    /// <param name="configuration">
    /// Application configuration used to read <c>Caching:Provider</c>,
    /// <c>ConnectionStrings:Redis</c> (when Redis), and environment for key prefixing.
    /// </param>
    /// <returns>The same <paramref name="services"/> for chaining.</returns>
    /// <exception cref="InvalidOperationException">
    /// Thrown when Redis is selected and <c>ConnectionStrings:Redis</c> is absent.
    /// </exception>
    public static IServiceCollection AddCachingModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(services);
        ArgumentNullException.ThrowIfNull(configuration);

        services.AddMemoryCache();

        if (IsMemoryProvider(configuration))
        {
            services.AddSingleton<ICacheService, MemoryCacheService>();
            services.AddSingleton<IDistributedLockService, MemoryDistributedLockService>();
        }
        else
        {
            var connectionString = configuration.GetConnectionString("Redis")
                ?? throw new InvalidOperationException(
                    "ConnectionStrings:Redis is required when Caching:Provider is Redis (default).");

            var multiplexer = ConnectionMultiplexer.Connect(connectionString);
            services.AddSingleton<IConnectionMultiplexer>(multiplexer);
            services.AddSingleton<ICacheService, RedisCacheService>();
            services.AddSingleton<IDistributedLockService, RedisDistributedLockService>();
        }

        services.AddSingleton<ISessionCacheService, SessionCacheService>();
        services.AddSingleton<ICacheInvalidationService, CacheInvalidationService>();

        var environment = configuration["ASPNETCORE_ENVIRONMENT"] ?? "Development";
        CacheKeyBuilder.SetEnvironment(environment.ToLowerInvariant());

        return services;
    }
}
