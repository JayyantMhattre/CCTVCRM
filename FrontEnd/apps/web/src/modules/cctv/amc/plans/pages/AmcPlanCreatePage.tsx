import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { amcPlansApi } from '../api';
import { PageHeader } from '@/shared/components/PageHeader';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

function planDetailPath(planId: string): string {
  return ROUTES.cctv.admin.amcPlanDetail.replace(':planId', planId);
}

export default function AmcPlanCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { extractMessage } = useApiError();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const createMutation = useMutation({
    mutationFn: () =>
      amcPlansApi.create({
        code: code.trim(),
        name: name.trim(),
        description: description.trim() || null,
      }),
    onSuccess: (plan) => {
      toast.success('AMC plan created');
      void navigate(planDetailPath(plan.id));
    },
  });

  const canSubmit = code.trim().length > 0 && name.trim().length > 0;

  return (
    <div>
      <PageHeader title="New AMC plan" subtitle="Define plan code and display name">
        <Link to={ROUTES.cctv.admin.amcPlans} className="btn btn-outline-secondary btn-sm">
          Back to plans
        </Link>
      </PageHeader>

      {createMutation.error && (
        <AlertMessage message={extractMessage(createMutation.error)} variant="danger" />
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label" htmlFor="plan-code">
              Plan code
            </label>
            <input
              id="plan-code"
              className="form-control"
              placeholder="e.g. PLAN-PREM"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <div className="form-text">Unique identifier; stored in uppercase.</div>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="plan-name">
              Name
            </label>
            <input
              id="plan-name"
              className="form-control"
              placeholder="e.g. Premium AMC"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="plan-description">
              Description
            </label>
            <textarea
              id="plan-description"
              className="form-control"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={createMutation.isPending || !canSubmit}
            onClick={() => createMutation.mutate()}
          >
            Create plan
          </button>
        </div>
      </div>
    </div>
  );
}
