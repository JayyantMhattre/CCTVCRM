using System.Collections.Concurrent;
using Ashraak.Caching.Abstractions;

namespace Ashraak.Caching.Redis.Services;

/// <summary>
/// Process-local implementation of <see cref="IDistributedLockService"/> using
/// <see cref="SemaphoreSlim"/>. Used when <c>Caching:Provider=Memory</c>.
/// </summary>
internal sealed class MemoryDistributedLockService : IDistributedLockService
{
    private readonly ConcurrentDictionary<string, SemaphoreSlim> _locks =
        new(StringComparer.Ordinal);

    /// <inheritdoc/>
    public async Task<IDistributedLock> AcquireAsync(
        string resource,
        TimeSpan expiry,
        TimeSpan? wait = null,
        TimeSpan? retry = null,
        CancellationToken cancellationToken = default)
    {
        _ = expiry;
        _ = retry;

        var semaphore = _locks.GetOrAdd(resource, static _ => new SemaphoreSlim(1, 1));
        var effectiveWait = wait ?? TimeSpan.FromSeconds(5);
        var acquired = await semaphore.WaitAsync(effectiveWait, cancellationToken);

        return new MemoryDistributedLock(acquired ? semaphore : null, acquired);
    }
}
