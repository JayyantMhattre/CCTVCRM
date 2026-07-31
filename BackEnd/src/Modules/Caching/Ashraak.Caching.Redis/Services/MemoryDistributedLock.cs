using Ashraak.Caching.Abstractions;

namespace Ashraak.Caching.Redis.Services;

/// <summary>
/// Process-local lock token backed by a <see cref="SemaphoreSlim"/>.
/// Suitable for single-instance hosts when Redis is not available.
/// </summary>
internal sealed class MemoryDistributedLock : IDistributedLock
{
    private readonly SemaphoreSlim? _semaphore;
    private bool _released;

    /// <summary>
    /// Creates a lock token. Called by <see cref="MemoryDistributedLockService.AcquireAsync"/>.
    /// </summary>
    /// <param name="semaphore">The semaphore holding the lock when acquired; otherwise null.</param>
    /// <param name="isAcquired">Whether the lock was successfully acquired.</param>
    public MemoryDistributedLock(SemaphoreSlim? semaphore, bool isAcquired)
    {
        _semaphore = semaphore;
        IsAcquired = isAcquired;
        _released = !isAcquired;
    }

    /// <inheritdoc/>
    public bool IsAcquired { get; }

    /// <inheritdoc/>
    public ValueTask DisposeAsync()
    {
        if (!_released && IsAcquired && _semaphore is not null)
        {
            _semaphore.Release();
            _released = true;
        }

        return ValueTask.CompletedTask;
    }
}
