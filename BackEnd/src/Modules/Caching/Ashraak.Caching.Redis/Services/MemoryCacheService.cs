using System.Collections.Concurrent;
using Ashraak.Caching.Abstractions;
using Microsoft.Extensions.Caching.Memory;

namespace Ashraak.Caching.Redis.Services;

/// <summary>
/// In-process <see cref="IMemoryCache"/> implementation of <see cref="ICacheService"/>.
/// Used when <c>Caching:Provider=Memory</c> (e.g. hosts without Redis). Redis remains
/// available by setting <c>Caching:Provider=Redis</c> and <c>ConnectionStrings:Redis</c>.
/// </summary>
internal sealed class MemoryCacheService : ICacheService
{
    private static readonly TimeSpan DefaultExpiry = TimeSpan.FromMinutes(30);

    private readonly IMemoryCache _memoryCache;
    private readonly ConcurrentDictionary<string, byte> _knownKeys = new(StringComparer.Ordinal);

    /// <summary>
    /// Initialises the service with the shared in-process memory cache.
    /// </summary>
    /// <param name="memoryCache">The process-local memory cache.</param>
    public MemoryCacheService(IMemoryCache memoryCache)
    {
        ArgumentNullException.ThrowIfNull(memoryCache);
        _memoryCache = memoryCache;
    }

    /// <inheritdoc/>
    public Task<T?> GetAsync<T>(string key, CancellationToken cancellationToken = default)
    {
        _memoryCache.TryGetValue(key, out T? cached);
        return Task.FromResult(cached);
    }

    /// <inheritdoc/>
    public async Task<T> GetOrSetAsync<T>(
        string key,
        Func<CancellationToken, Task<T>> factory,
        TimeSpan? expiry = null,
        CancellationToken cancellationToken = default)
    {
        var existing = await GetAsync<T>(key, cancellationToken);
        if (existing is not null)
        {
            return existing;
        }

        var value = await factory(cancellationToken);
        await SetAsync(key, value, expiry, cancellationToken);
        return value;
    }

    /// <inheritdoc/>
    public Task SetAsync<T>(string key, T value, TimeSpan? expiry = null, CancellationToken cancellationToken = default)
    {
        var effectiveExpiry = expiry ?? DefaultExpiry;
        _memoryCache.Set(key, value, effectiveExpiry);
        _knownKeys[key] = 0;
        return Task.CompletedTask;
    }

    /// <inheritdoc/>
    public Task RemoveAsync(string key, CancellationToken cancellationToken = default)
    {
        _memoryCache.Remove(key);
        _knownKeys.TryRemove(key, out _);
        return Task.CompletedTask;
    }

    /// <inheritdoc/>
    public Task RemoveByPrefixAsync(string prefix, CancellationToken cancellationToken = default)
    {
        foreach (var key in _knownKeys.Keys)
        {
            if (!key.StartsWith(prefix, StringComparison.Ordinal))
            {
                continue;
            }

            _memoryCache.Remove(key);
            _knownKeys.TryRemove(key, out _);
        }

        return Task.CompletedTask;
    }

    /// <inheritdoc/>
    public Task<bool> ExistsAsync(string key, CancellationToken cancellationToken = default)
    {
        return Task.FromResult(_memoryCache.TryGetValue(key, out _));
    }
}
