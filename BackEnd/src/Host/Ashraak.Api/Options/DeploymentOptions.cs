namespace Ashraak.Api.Options;

/// <summary>
/// Deployment topology for this API instance.
/// Single-tenant: one customer per stack (separate DB). Multi-tenant: shared SaaS (legacy).
/// </summary>
public sealed class DeploymentOptions
{
    public const string SectionName = "Deployment";

    /// <summary>
    /// <c>SingleTenant</c> (default) — tenant from <see cref="TenantId"/> config only.
    /// <c>MultiTenant</c> — client must supply tenant on auth endpoints.
    /// </summary>
    public string Mode { get; set; } = "SingleTenant";

    /// <summary>
    /// The sole tenant for this deployment. Set per customer (e.g. Aarvii) in env/config.
    /// </summary>
    public Guid TenantId { get; set; }

    /// <summary>
    /// Optional display name for logs and UI branding (e.g. "Aarvii").
    /// </summary>
    public string? OrganizationName { get; set; }

    public bool IsSingleTenant =>
        !string.Equals(Mode, "MultiTenant", StringComparison.OrdinalIgnoreCase);
}
