using Ashraak.Api.Options;
using Ashraak.SharedKernel.Interfaces;
using Microsoft.Extensions.Options;

namespace Ashraak.Api.Infrastructure;

/// <summary>
/// Reads deployment tenant from configuration — one tenant per customer stack.
/// </summary>
internal sealed class DeploymentTenantResolver(IOptions<DeploymentOptions> options)
    : IDeploymentTenantResolver
{
    private readonly DeploymentOptions _options = options.Value;

    /// <inheritdoc/>
    public bool IsSingleTenantDeployment => _options.IsSingleTenant;

    /// <inheritdoc/>
    public Guid GetDeploymentTenantId() => _options.TenantId;
}
