import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { sitesApi } from '../api';
import { customersApi } from '@/modules/cctv/customers/api';
import { PageHeader } from '@/shared/components/PageHeader';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { Spinner } from '@/shared/components/Spinner';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

function siteDetailPath(siteId: string): string {
  return ROUTES.cctv.admin.siteDetail.replace(':siteId', siteId);
}

export default function SiteCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { extractMessage } = useApiError();
  const [customerId, setCustomerId] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');

  const customersQuery = useQuery({
    queryKey: ['cctv', 'customers', 'picker'],
    queryFn: () => customersApi.list({ pageSize: 200, status: 'Active' }),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      sitesApi.create({
        customerId,
        name: name.trim(),
        address: address.trim(),
        city: city.trim(),
      }),
    onSuccess: (site) => {
      toast.success('Site created');
      void navigate(siteDetailPath(site.id));
    },
  });

  const canSubmit =
    customerId.length > 0 &&
    name.trim().length > 0 &&
    address.trim().length > 0 &&
    city.trim().length > 0;

  if (customersQuery.isLoading) {
    return <Spinner fullPage />;
  }

  return (
    <div>
      <PageHeader title="New site" subtitle="Add a service site for a customer">
        <Link to={ROUTES.cctv.admin.sites} className="btn btn-outline-secondary btn-sm">
          Back to sites
        </Link>
      </PageHeader>

      {customersQuery.error && (
        <AlertMessage message={extractMessage(customersQuery.error)} variant="danger" />
      )}
      {createMutation.error && (
        <AlertMessage message={extractMessage(createMutation.error)} variant="danger" />
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label" htmlFor="site-customer">
              Customer
            </label>
            <select
              id="site-customer"
              className="form-select"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">— Select customer —</option>
              {(customersQuery.data?.items ?? []).map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.customerNumber})
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="site-name">
              Site name
            </label>
            <input
              id="site-name"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="site-address">
              Address
            </label>
            <textarea
              id="site-address"
              className="form-control"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="site-city">
              City
            </label>
            <input
              id="site-city"
              className="form-control"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={createMutation.isPending || !canSubmit}
            onClick={() => createMutation.mutate()}
          >
            Create site
          </button>
        </div>
      </div>
    </div>
  );
}
