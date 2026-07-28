import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { schedulesApi } from '../api';
import { amcContractsApi } from '@/modules/cctv/amc/contracts/api';
import { PageHeader } from '@/shared/components/PageHeader';
import { Spinner } from '@/shared/components/Spinner';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

export default function ScheduleCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { extractMessage } = useApiError();
  const [contractId, setContractId] = useState('');
  const [contractTermId, setContractTermId] = useState('');
  const [siteId, setSiteId] = useState('');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  const contractsQuery = useQuery({
    queryKey: ['cctv', 'amc-contracts', 'active-picker'],
    queryFn: () => amcContractsApi.list({ pageSize: 200, status: 'Active' }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      schedulesApi.create({
        contractTermId,
        siteId,
        scheduledDate,
        notes: notes.trim() || null,
      }),
    onSuccess: () => {
      toast.success('Schedule created');
      void navigate(ROUTES.cctv.admin.schedules);
    },
  });

  const activeContracts = (contractsQuery.data?.items ?? []).filter((c) => c.activeTermId);

  useEffect(() => {
    if (!contractId) {
      setSiteId('');
      setContractTermId('');
      return;
    }
    const contract = activeContracts.find((c) => c.id === contractId);
    if (contract) {
      setSiteId(contract.siteId);
      setContractTermId(contract.activeTermId ?? '');
    }
  }, [contractId, activeContracts]);

  const canSubmit = contractTermId.length > 0 && siteId.length > 0 && scheduledDate.length > 0;

  if (contractsQuery.isLoading) return <Spinner fullPage />;
  if (contractsQuery.error) {
    return <AlertMessage message={extractMessage(contractsQuery.error)} variant="danger" />;
  }

  return (
    <div>
      <PageHeader title="New schedule" subtitle="Create an ad-hoc service visit schedule">
        <Link to={ROUTES.cctv.admin.schedules} className="btn btn-outline-secondary btn-sm">
          Back to schedules
        </Link>
      </PageHeader>

      {createMutation.error && (
        <AlertMessage message={extractMessage(createMutation.error)} variant="danger" />
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label" htmlFor="schedule-contract">
              Active AMC contract *
            </label>
            <select
              id="schedule-contract"
              className="form-select"
              value={contractId}
              onChange={(e) => setContractId(e.target.value)}
              required
            >
              <option value="">— Select contract —</option>
              {activeContracts.map((contract) => (
                <option key={contract.id} value={contract.id}>
                  {contract.contractNumber} — {contract.planCode ?? 'Plan'}
                </option>
              ))}
            </select>
            {activeContracts.length === 0 && (
              <div className="form-text text-warning">
                No active contracts with a current term. Create an AMC contract first.
              </div>
            )}
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="schedule-date">
              Scheduled date *
            </label>
            <input
              id="schedule-date"
              type="date"
              className="form-control"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="schedule-notes">
              Notes
            </label>
            <textarea
              id="schedule-notes"
              className="form-control"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={createMutation.isPending || !canSubmit}
            onClick={() => createMutation.mutate()}
          >
            Create schedule
          </button>
        </div>
      </div>
    </div>
  );
}
