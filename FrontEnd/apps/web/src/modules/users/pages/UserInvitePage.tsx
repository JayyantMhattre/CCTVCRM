import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { authApi } from '@/modules/auth/api';
import { PageHeader } from '@/shared/components/PageHeader';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

const ROLES = ['Admin', 'Manager', 'Member', 'Customer', 'Engineer'] as const;

export default function UserInvitePage() {
  const toast = useToast();
  const { extractMessage } = useApiError();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string>('Member');
  const [expiryDays, setExpiryDays] = useState('7');
  const [invitationToken, setInvitationToken] = useState<string | null>(null);

  const inviteMutation = useMutation({
    mutationFn: () =>
      authApi.createInvitation({
        email: email.trim(),
        role,
        expiryDays: Number(expiryDays) || 7,
      }),
    onSuccess: (result) => {
      toast.success('Invitation sent');
      setInvitationToken(result.token);
      setEmail('');
    },
  });

  const canSubmit = email.trim().length > 0 && Number(expiryDays) > 0;

  return (
    <div>
      <PageHeader title="Invite user" subtitle="Send an invitation to join your company">
        <Link to={ROUTES.users.list} className="btn btn-outline-secondary btn-sm">
          Back to users
        </Link>
      </PageHeader>

      {inviteMutation.error && (
        <AlertMessage message={extractMessage(inviteMutation.error)} variant="danger" />
      )}

      {invitationToken && (
        <AlertMessage
          variant="success"
          message={`Invitation created. Share this token with the user to complete registration: ${invitationToken}`}
        />
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label" htmlFor="invite-email">
              Email *
            </label>
            <input
              id="invite-email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="invite-role">
                Role
              </label>
              <select
                id="invite-role"
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="invite-expiry">
                Expires in (days)
              </label>
              <input
                id="invite-expiry"
                type="number"
                min="1"
                max="30"
                className="form-control"
                value={expiryDays}
                onChange={(e) => setExpiryDays(e.target.value)}
              />
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={inviteMutation.isPending || !canSubmit}
            onClick={() => inviteMutation.mutate()}
          >
            Send invitation
          </button>
        </div>
      </div>
    </div>
  );
}
