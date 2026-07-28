using Ashraak.SharedKernel.Interfaces;
using Microsoft.AspNetCore.Http;

namespace Ashraak.Auth.Api;

/// <summary>
/// Resolves tenant for auth endpoints from deployment config or explicit client input.
/// </summary>
internal static class AuthTenantResolution
{
    internal static bool TryResolve(
        HttpContext context,
        IDeploymentTenantResolver deploymentTenantResolver,
        Guid? requestTenantId,
        out Guid tenantId,
        out IResult? errorResult)
    {
        if (deploymentTenantResolver.IsSingleTenantDeployment)
        {
            tenantId = deploymentTenantResolver.GetDeploymentTenantId();
            if (tenantId == Guid.Empty)
            {
                errorResult = Results.Problem(
                    "Deployment:TenantId is not configured for this instance.",
                    statusCode: StatusCodes.Status500InternalServerError);
                return false;
            }

            errorResult = null;
            return true;
        }

        if (requestTenantId is { } id && id != Guid.Empty)
        {
            tenantId = id;
            errorResult = null;
            return true;
        }

        var header = context.Request.Headers["X-Tenant-ID"].FirstOrDefault();
        if (Guid.TryParse(header, out var fromHeader) && fromHeader != Guid.Empty)
        {
            tenantId = fromHeader;
            errorResult = null;
            return true;
        }

        tenantId = Guid.Empty;
        errorResult = Results.BadRequest(new
        {
            error = "invalid_tenant",
            error_description = "A valid tenant_id is required."
        });
        return false;
    }
}
