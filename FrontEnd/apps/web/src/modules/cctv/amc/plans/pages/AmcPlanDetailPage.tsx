import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { amcPlansApi } from '../api';
import { PageHeader } from '@/shared/components/PageHeader';
import { Spinner } from '@/shared/components/Spinner';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

function parseServicesInput(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export default function AmcPlanDetailPage() {
  const { planId = '' } = useParams<{ planId: string }>();
  const { extractMessage } = useApiError();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [showVersionForm, setShowVersionForm] = useState(false);
  const [price, setPrice] = useState('');
  const [visitFrequency, setVisitFrequency] = useState('4');
  const [includedServices, setIncludedServices] = useState('');
  const [slaDescription, setSlaDescription] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().slice(0, 10));

  const { data: plan, isLoading, error } = useQuery({
    queryKey: ['cctv', 'amc-plans', planId],
    queryFn: () => amcPlansApi.get(planId),
    enabled: Boolean(planId),
  });

  const createVersionMutation = useMutation({
    mutationFn: () =>
      amcPlansApi.createVersion(planId, {
        price: Number(price),
        visitFrequency: Number(visitFrequency),
        includedServices: parseServicesInput(includedServices),
        slaDescription: slaDescription.trim(),
        effectiveFrom,
      }),
    onSuccess: () => {
      toast.success('Plan version created');
      setShowVersionForm(false);
      setPrice('');
      setIncludedServices('');
      setSlaDescription('');
      void queryClient.invalidateQueries({ queryKey: ['cctv', 'amc-plans', planId] });
    },
  });

  const publishMutation = useMutation({
    mutationFn: ({ versionId, rowVersion }: { versionId: string; rowVersion: number }) =>
      amcPlansApi.publishVersion(planId, versionId, rowVersion),
    onSuccess: () => {
      toast.success('Plan version published');
      void queryClient.invalidateQueries({ queryKey: ['cctv', 'amc-plans', planId] });
    },
  });

  if (isLoading) return <Spinner fullPage />;
  if (error) return <AlertMessage message={extractMessage(error)} variant="danger" />;
  if (!plan) return null;

  const canCreateVersion =
    price.trim().length > 0 &&
    Number(visitFrequency) > 0 &&
    slaDescription.trim().length > 0 &&
    effectiveFrom.length > 0;

  return (
    <div>
      <PageHeader title={plan.name} subtitle={plan.planCode}>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setShowVersionForm((open) => !open)}
          >
            {showVersionForm ? 'Cancel' : 'Add version'}
          </button>
          <Link to={ROUTES.cctv.admin.amcPlans} className="btn btn-outline-secondary btn-sm">
            Back to plans
          </Link>
        </div>
      </PageHeader>

      {(createVersionMutation.error || publishMutation.error) && (
        <AlertMessage
          message={extractMessage(createVersionMutation.error ?? publishMutation.error)}
          variant="danger"
        />
      )}

      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body">
          <dl className="row mb-0">
            <dt className="col-sm-3">Status</dt>
            <dd className="col-sm-9">
              <span className={`badge ${plan.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                {plan.status}
              </span>
            </dd>
            <dt className="col-sm-3">Description</dt>
            <dd className="col-sm-9">{plan.description ?? '—'}</dd>
          </dl>
        </div>
      </div>

      {showVersionForm && (
        <div className="card border-0 shadow-sm mb-3">
          <div className="card-header bg-white">
            <strong>New version</strong>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label" htmlFor="version-price">
                  Price
                </label>
                <input
                  id="version-price"
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="version-visits">
                  Visits per year
                </label>
                <input
                  id="version-visits"
                  type="number"
                  min="1"
                  className="form-control"
                  value={visitFrequency}
                  onChange={(e) => setVisitFrequency(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label" htmlFor="version-effective">
                  Effective from
                </label>
                <input
                  id="version-effective"
                  type="date"
                  className="form-control"
                  value={effectiveFrom}
                  onChange={(e) => setEffectiveFrom(e.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="version-services">
                  Included services
                </label>
                <textarea
                  id="version-services"
                  className="form-control"
                  rows={3}
                  placeholder="One service per line"
                  value={includedServices}
                  onChange={(e) => setIncludedServices(e.target.value)}
                />
              </div>
              <div className="col-12">
                <label className="form-label" htmlFor="version-sla">
                  SLA description
                </label>
                <textarea
                  id="version-sla"
                  className="form-control"
                  rows={2}
                  value={slaDescription}
                  onChange={(e) => setSlaDescription(e.target.value)}
                />
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary mt-3"
              disabled={createVersionMutation.isPending || !canCreateVersion}
              onClick={() => createVersionMutation.mutate()}
            >
              Save version
            </button>
          </div>
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white">
          <strong>Versions</strong>
        </div>
        <div className="table-responsive">
          <table className="table table-sm mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Price</th>
                <th>Visits/yr</th>
                <th>Effective from</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {plan.versions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-muted text-center py-4">
                    No versions yet. Add a version and publish it to make the plan available.
                  </td>
                </tr>
              ) : (
                plan.versions.map((v) => (
                  <tr key={v.id}>
                    <td>v{v.versionNo}</td>
                    <td>{v.price.toLocaleString()}</td>
                    <td>{v.visitFrequencyPerYear}</td>
                    <td>{v.effectiveFrom}</td>
                    <td>
                      <span className="badge bg-light text-dark">{v.status}</span>
                    </td>
                    <td className="text-end">
                      {v.status === 'Draft' ? (
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm"
                          disabled={publishMutation.isPending}
                          onClick={() =>
                            publishMutation.mutate({ versionId: v.id, rowVersion: plan.rowVersion })
                          }
                        >
                          Publish
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
