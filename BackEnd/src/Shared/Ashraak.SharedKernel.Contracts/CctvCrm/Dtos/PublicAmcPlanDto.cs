namespace Ashraak.SharedKernel.Contracts.CctvCrm.Dtos;

/// <summary>Published AMC plan row for the public website (GET /cctv/public/amc-plans).</summary>
public sealed record PublicAmcPlanDto(
    Guid Id,
    string PlanCode,
    string Name,
    string? Description,
    decimal Price,
    int VisitFrequencyPerYear,
    IReadOnlyList<string> IncludedServices,
    string SlaTerms);
