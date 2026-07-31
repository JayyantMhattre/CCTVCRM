namespace Ashraak.BuildingBlocks.Infrastructure.Persistence;

/// <summary>
/// Resolves the single shared Postgres connection for EF design-time factories and tools.
/// Prefer <c>ConnectionStrings__DefaultConnection</c> (same env key as the running app).
/// </summary>
public static class DesignTimePostgres
{
    /// <summary>Local Docker / developer default matching <c>appsettings.json</c>.</summary>
    public const string LocalDefault =
        "Host=localhost;Port=5432;Database=ashraak;Username=ashraak;Password=ashraak_dev";

    /// <summary>
    /// Returns <c>ConnectionStrings__DefaultConnection</c> when set; otherwise <see cref="LocalDefault"/>.
    /// </summary>
    public static string ResolveConnectionString() =>
        Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
        ?? LocalDefault;
}
