using Ashraak.SharedKernel.Contracts.Audit.Dtos;
using Ashraak.SharedKernel.Contracts.Audit.Interfaces;

namespace Ashraak.Audit.Infrastructure.Services;

/// <summary>
/// No-op <see cref="IAuditService"/> used when <c>Audit:Provider=Null</c>
/// (hosts without MongoDB). Writes are discarded; Mongo remains available via
/// <c>Audit:Provider=Mongo</c> and <c>ConnectionStrings:MongoDB</c>.
/// </summary>
internal sealed class NullAuditService : IAuditService
{
    /// <inheritdoc/>
    public Task LogAsync(AuditEntryDto entry, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entry);
        return Task.CompletedTask;
    }
}
