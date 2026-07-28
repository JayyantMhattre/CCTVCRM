namespace Ashraak.SharedKernel.Interfaces;

/// <summary>
/// Resolves the active tenant for a deployed instance.
/// In single-tenant mode each customer (e.g. Aarvii) runs its own API and database;
/// users authenticate with email/password only — no tenant identifier in the UI.
/// </summary>
public interface IDeploymentTenantResolver
{
    /// <summary>
    /// Gets a value indicating whether this instance serves exactly one tenant
    /// (configured via <c>Deployment:TenantId</c>).
    /// </summary>
    bool IsSingleTenantDeployment { get; }

    /// <summary>
    /// Gets the tenant identifier bound to this deployment.
    /// Returns <see cref="Guid.Empty"/> when not configured.
    /// </summary>
    Guid GetDeploymentTenantId();
}
