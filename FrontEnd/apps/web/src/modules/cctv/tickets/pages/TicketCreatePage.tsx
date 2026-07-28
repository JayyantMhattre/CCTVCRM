import { useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ticketsApi } from '../api';
import { sitesApi } from '@/modules/cctv/sites/api';
import type { TicketPriority } from '../types';
import { PageHeader } from '@/shared/components/PageHeader';
import { Spinner } from '@/shared/components/Spinner';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

const PRIORITIES: readonly TicketPriority[] = ['Low', 'Medium', 'High', 'Critical'];

export default function TicketCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { extractMessage } = useApiError();
  const [siteId, setSiteId] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('Medium');

  const sitesQuery = useQuery({
    queryKey: ['cctv', 'sites', 'picker'],
    queryFn: () => sitesApi.list({ pageSize: 200, status: 'Active' }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      ticketsApi.create({
        siteId,
        subject: subject.trim(),
        description: description.trim(),
        priority,
      }),
    onSuccess: (ticket) => {
      toast.success('Ticket created');
      void navigate(ROUTES.cctv.admin.ticketDetail.replace(':ticketId', ticket.id));
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    createMutation.mutate();
  }

  if (sitesQuery.isLoading) return <Spinner fullPage />;
  if (sitesQuery.error) {
    return <AlertMessage message={extractMessage(sitesQuery.error)} variant="danger" />;
  }

  const sites = sitesQuery.data?.items ?? [];

  return (
    <div>
      <PageHeader title="New ticket" subtitle="Create a support ticket for a customer site">
        <Link to={ROUTES.cctv.admin.tickets} className="btn btn-outline-secondary btn-sm">
          Back to tickets
        </Link>
      </PageHeader>

      {createMutation.error && (
        <AlertMessage message={extractMessage(createMutation.error)} variant="danger" />
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="ticket-site">
                Site *
              </label>
              <select
                id="ticket-site"
                className="form-select"
                required
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
              >
                <option value="">— Select site —</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name} — {site.city}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="ticket-subject">
                Subject *
              </label>
              <input
                id="ticket-subject"
                className="form-control"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="ticket-description">
                Description *
              </label>
              <textarea
                id="ticket-description"
                className="form-control"
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="ticket-priority">
                Priority
              </label>
              <select
                id="ticket-priority"
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create ticket'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
