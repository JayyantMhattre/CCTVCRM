using System.Security.Claims;
using Ashraak.SharedKernel.Interfaces;
using Microsoft.AspNetCore.Http;

namespace Ashraak.Api.Infrastructure;

/// <summary>
/// HTTP-context-backed implementation of <see cref="ICurrentUser"/>.
/// Reads identity claims from the JWT access token that ASP.NET Core's
/// authentication middleware has validated and placed on <c>HttpContext.User</c>.
/// </summary>
/// <remarks>
/// Registered as a scoped service so that a new instance is created per HTTP request.
/// Injected into command/query handlers to provide authenticated user context
/// without a direct dependency on <c>IHttpContextAccessor</c>.
/// </remarks>
internal sealed class CurrentUser : ICurrentUser
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    /// <summary>Initialises the service with the HTTP context accessor.</summary>
    public CurrentUser(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    private ClaimsPrincipal? User => _httpContextAccessor.HttpContext?.User;

    private static string? FindClaimValue(ClaimsPrincipal? user, params string[] claimTypes)
    {
        if (user is null)
            return null;

        foreach (var claimType in claimTypes)
        {
            var value = user.FindFirstValue(claimType);
            if (!string.IsNullOrWhiteSpace(value))
                return value;
        }

        return null;
    }

    /// <inheritdoc/>
    public bool IsAuthenticated => User?.Identity?.IsAuthenticated ?? false;

    /// <inheritdoc/>
    /// <remarks>OpenIddict emits <c>sub</c>; inbound claim mapping is not enabled.</remarks>
    public Guid UserId => Guid.TryParse(
        FindClaimValue(User, ClaimTypes.NameIdentifier, "sub"),
        out var id) ? id : Guid.Empty;

    /// <inheritdoc/>
    /// <remarks>Extracted from the custom <c>tenant_id</c> JWT claim.</remarks>
    public Guid TenantId => Guid.TryParse(
        FindClaimValue(User, "tenant_id", "tenantId"),
        out var id) ? id : Guid.Empty;

    /// <inheritdoc/>
    public string Email =>
        FindClaimValue(User, ClaimTypes.Email, "email") ?? string.Empty;

    /// <inheritdoc/>
    public IReadOnlyList<string> Roles
    {
        get
        {
            if (User is null)
                return [];

            return User.FindAll(ClaimTypes.Role)
                .Concat(User.FindAll("role"))
                .Select(c => c.Value)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();
        }
    }

    /// <inheritdoc/>
    /// <remarks>All <c>"permission"</c> claims embedded in the JWT by OpenIddict at token issuance.</remarks>
    public IReadOnlyList<string> Permissions =>
        User?.FindAll("permission").Select(c => c.Value).ToList() ?? [];

    /// <inheritdoc/>
    public bool IsInRole(string role) => Roles.Contains(role, StringComparer.OrdinalIgnoreCase);

    /// <inheritdoc/>
    public bool HasPermission(string permission) => Permissions.Contains(permission, StringComparer.OrdinalIgnoreCase);
}
