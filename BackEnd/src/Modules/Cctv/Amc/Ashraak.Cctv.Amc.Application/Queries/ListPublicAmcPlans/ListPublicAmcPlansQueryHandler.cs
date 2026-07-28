using Ashraak.Cctv.Amc.Application.Mapping;
using Ashraak.Cctv.Amc.Domain.Enums;
using Ashraak.Cctv.Amc.Domain.Repositories;
using Ashraak.SharedKernel.Contracts.CctvCrm;
using Ashraak.SharedKernel.Contracts.CctvCrm.Dtos;
using Ashraak.SharedKernel.Contracts.FeatureFlags.Interfaces;
using Ashraak.SharedKernel.Results;
using MediatR;

namespace Ashraak.Cctv.Amc.Application.Queries.ListPublicAmcPlans;

internal sealed class ListPublicAmcPlansQueryHandler(
    IAmcPlanRepository repository,
    IFeatureFlagService featureFlags) : IRequestHandler<ListPublicAmcPlansQuery, Result<IReadOnlyList<PublicAmcPlanDto>>>
{
    public async Task<Result<IReadOnlyList<PublicAmcPlanDto>>> Handle(
        ListPublicAmcPlansQuery request,
        CancellationToken cancellationToken)
    {
        if (!await featureFlags.IsEnabledAsync(CctvFeatureFlags.AmcEnabled, request.TenantId, cancellationToken))
            return Array.Empty<PublicAmcPlanDto>();

        var result = await repository.GetPagedAsync(1, 100, PlanStatus.Active, null, cancellationToken);
        var items = result.Items
            .Select(AmcMapper.ToPublicAmcPlan)
            .Where(plan => plan is not null)
            .Cast<PublicAmcPlanDto>()
            .ToList();

        return items;
    }
}
