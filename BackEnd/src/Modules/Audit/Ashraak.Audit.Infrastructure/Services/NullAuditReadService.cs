using Ashraak.Audit.Application.Abstractions;
using Ashraak.SharedKernel.Contracts.Audit.Dtos;

namespace Ashraak.Audit.Infrastructure.Services;

/// <summary>
/// Empty-result <see cref="IAuditReadService"/> used when <c>Audit:Provider=Null</c>.
/// </summary>
internal sealed class NullAuditReadService : IAuditReadService
{
    /// <inheritdoc/>
    public Task<AuditLogPageDto> QueryAsync(
        Guid tenantId,
        string? module,
        string? search,
        DateTime? from,
        DateTime? to,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        return Task.FromResult(new AuditLogPageDto(Array.Empty<AuditLogItemDto>(), page, pageSize, 0));
    }
}
