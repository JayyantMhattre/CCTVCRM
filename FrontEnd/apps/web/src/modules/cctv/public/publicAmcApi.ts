import { apiClient } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';

export interface PublicAmcPlan {
  readonly id: string;
  readonly planCode: string;
  readonly name: string;
  readonly description: string | null;
  readonly price: number;
  readonly visitFrequencyPerYear: number;
  readonly includedServices: readonly string[];
  readonly slaTerms: string;
}

function str(raw: Record<string, unknown>, camel: string, pascal: string): string {
  return String(raw[camel] ?? raw[pascal] ?? '');
}

function num(raw: Record<string, unknown>, camel: string, pascal: string): number {
  return Number(raw[camel] ?? raw[pascal] ?? 0);
}

function mapPublicAmcPlan(raw: Record<string, unknown>): PublicAmcPlan {
  const servicesRaw = (raw.includedServices ?? raw.IncludedServices ?? []) as unknown[];
  return {
    id: str(raw, 'id', 'Id'),
    planCode: str(raw, 'planCode', 'PlanCode'),
    name: str(raw, 'name', 'Name'),
    description: (raw.description ?? raw.Description ?? null) as string | null,
    price: num(raw, 'price', 'Price'),
    visitFrequencyPerYear: num(raw, 'visitFrequencyPerYear', 'VisitFrequencyPerYear'),
    includedServices: servicesRaw.map((s) => String(s)),
    slaTerms: str(raw, 'slaTerms', 'SlaTerms'),
  };
}

export const publicAmcApi = {
  list: async (): Promise<readonly PublicAmcPlan[]> => {
    const res = await apiClient.get<unknown[]>(ENDPOINTS.cctv.publicAmcPlans);
    return (res.data ?? []).map((item) => mapPublicAmcPlan(item as Record<string, unknown>));
  },
};
