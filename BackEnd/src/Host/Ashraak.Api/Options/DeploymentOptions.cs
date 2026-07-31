namespace Ashraak.Api.Options;

/// <summary>
/// Deployment topology for this API instance.
/// Default is one customer per site/database (not shared multi-tenant SaaS).
/// </summary>
public sealed class DeploymentOptions
{
    public const string SectionName = "Deployment";

    /// <summary>
    /// <c>SingleTenant</c> (default) — one company per database; company id from <see cref="TenantId"/>.
    /// <c>MultiTenant</c> — legacy shared-DB mode (not used for Aarvii hosting).
    /// </summary>
    public string Mode { get; set; } = "SingleTenant";

    /// <summary>
    /// Fixed company/workspace GUID for this database.
    /// Same value as the single row in <c>tenant.tenants</c>. Not a multi-tenant picker.
    /// </summary>
    public Guid TenantId { get; set; }

    /// <summary>
    /// Optional display name for logs and UI branding (e.g. "Aarvii").
    /// </summary>
    public string? OrganizationName { get; set; }

    public bool IsSingleTenant =>
        !string.Equals(Mode, "MultiTenant", StringComparison.OrdinalIgnoreCase);
}
