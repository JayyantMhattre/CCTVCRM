import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { amcContractsApi } from '../api';
import { amcPlansApi } from '../../plans/api';
import { sitesApi } from '@/modules/cctv/sites/api';
import { PageHeader } from '@/shared/components/PageHeader';
import { Spinner } from '@/shared/components/Spinner';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

export default function AmcContractCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { extractMessage } = useApiError();
  const [siteId, setSiteId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [planId, setPlanId] = useState('');
  const [planVersionId, setPlanVersionId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');
  const [price, setPrice] = useState('');

  const sitesQuery = useQuery({
    queryKey: ['cctv', 'sites', 'picker'],
    queryFn: () => sitesApi.list({ pageSize: 200, status: 'Active' }),
  });

  const plansQuery = useQuery({
    queryKey: ['cctv', 'amc-plans', 'picker'],
    queryFn: () => amcPlansApi.list({ pageSize: 100, status: 'Active' }),
  });

  const planDetailQuery = useQuery({
    queryKey: ['cctv', 'amc-plans', planId, 'versions'],
    queryFn: () => amcPlansApi.get(planId),
    enabled: Boolean(planId),
  });

  const publishedVersions = useMemo(
    () => (planDetailQuery.data?.versions ?? []).filter((v) => v.status === 'Published'),
    [planDetailQuery.data?.versions],
  );

  useEffect(() => {
    const site = sitesQuery.data?.items.find((s) => s.id === siteId);
    if (site) {
      setCustomerId(site.customerId);
    }
  }, [siteId, sitesQuery.data?.items]);

  useEffect(() => {
    setPlanVersionId('');
  }, [planId]);

  useEffect(() => {
    const version = publishedVersions.find((v) => v.id === planVersionId);
    if (version) {
      setPrice(String(version.price));
    }
  }, [planVersionId, publishedVersions]);

  const createMutation = useMutation({
    mutationFn: () =>
      amcContractsApi.create({
        siteId,
        customerId,
        planVersionId,
        startDate,
        endDate,
        price: Number(price),
      }),
    onSuccess: (contract) => {
      toast.success('AMC contract created');
      void navigate(ROUTES.cctv.admin.amcContractDetail.replace(':contractId', contract.id));
    },
  });

  const canSubmit =
    siteId.length > 0 &&
    customerId.length > 0 &&
    planVersionId.length > 0 &&
    startDate.length > 0 &&
    endDate.length > 0 &&
    price.trim().length > 0 &&
    Number(price) >= 0;

  if (sitesQuery.isLoading || plansQuery.isLoading) return <Spinner fullPage />;

  if (sitesQuery.error || plansQuery.error) {
    return (
      <AlertMessage
        message={extractMessage(sitesQuery.error ?? plansQuery.error)}
        variant="danger"
      />
    );
  }

  return (
    <div>
      <PageHeader title="New AMC contract" subtitle="Link a site to a published plan version">
        <Link to={ROUTES.cctv.admin.amcContracts} className="btn btn-outline-secondary btn-sm">
          Back to contracts
        </Link>
      </PageHeader>

      {createMutation.error && (
        <AlertMessage message={extractMessage(createMutation.error)} variant="danger" />
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label" htmlFor="contract-site">
              Site *
            </label>
            <select
              id="contract-site"
              className="form-select"
              value={siteId}
              onChange={(e) => setSiteId(e.target.value)}
              required
            >
              <option value="">— Select site —</option>
              {(sitesQuery.data?.items ?? []).map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name} — {site.city}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="contract-plan">
              AMC plan *
            </label>
            <select
              id="contract-plan"
              className="form-select"
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              required
            >
              <option value="">— Select plan —</option>
              {(plansQuery.data?.items ?? []).map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name} ({plan.planCode})
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="contract-version">
              Published version *
            </label>
            <select
              id="contract-version"
              className="form-select"
              value={planVersionId}
              onChange={(e) => setPlanVersionId(e.target.value)}
              disabled={!planId || planDetailQuery.isLoading}
              required
            >
              <option value="">— Select version —</option>
              {publishedVersions.map((version) => (
                <option key={version.id} value={version.id}>
                  v{version.versionNo} — {version.price.toLocaleString()} / {version.visitFrequencyPerYear} visits/yr
                </option>
              ))}
            </select>
            {planId && publishedVersions.length === 0 && !planDetailQuery.isLoading && (
              <div className="form-text text-warning">
                No published versions. Publish a plan version first.
              </div>
            )}
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <label className="form-label" htmlFor="contract-start">
                Start date *
              </label>
              <input
                id="contract-start"
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="contract-end">
                End date *
              </label>
              <input
                id="contract-end"
                type="date"
                className="form-control"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="contract-price">
                Agreed price *
              </label>
              <input
                id="contract-price"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={createMutation.isPending || !canSubmit}
            onClick={() => createMutation.mutate()}
          >
            Create contract
          </button>
        </div>
      </div>
    </div>
  );
}
