using Ashraak.SharedKernel.Contracts.CctvCrm.Dtos;
using Ashraak.SharedKernel.Results;
using MediatR;

namespace Ashraak.Cctv.Amc.Application.Queries.ListPublicAmcPlans;

/// <summary>Active AMC plans with a published version — for the public marketing site.</summary>
public sealed record ListPublicAmcPlansQuery(Guid TenantId) : IRequest<Result<IReadOnlyList<PublicAmcPlanDto>>>;
