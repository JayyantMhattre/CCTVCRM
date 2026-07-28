import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { customersApi } from '../api';
import { PageHeader } from '@/shared/components/PageHeader';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

function customerDetailPath(customerId: string): string {
  return ROUTES.cctv.admin.customerDetail.replace(':customerId', customerId);
}

export default function CustomerCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { extractMessage } = useApiError();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [city, setCity] = useState('');

  const createMutation = useMutation({
    mutationFn: () =>
      customersApi.create({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        billingAddress: billingAddress.trim(),
        city: city.trim(),
      }),
    onSuccess: (customer) => {
      toast.success('Customer created');
      void navigate(customerDetailPath(customer.id));
    },
  });

  const canSubmit =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    phone.trim().length > 0 &&
    billingAddress.trim().length > 0 &&
    city.trim().length > 0;

  return (
    <div>
      <PageHeader title="New customer" subtitle="Create a customer record">
        <Link to={ROUTES.cctv.admin.customers} className="btn btn-outline-secondary btn-sm">
          Back to customers
        </Link>
      </PageHeader>

      {createMutation.error && (
        <AlertMessage message={extractMessage(createMutation.error)} variant="danger" />
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="mb-3">
            <label className="form-label" htmlFor="customer-name">
              Name
            </label>
            <input
              id="customer-name"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="customer-email">
                Email
              </label>
              <input
                id="customer-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="customer-phone">
                Phone
              </label>
              <input
                id="customer-phone"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="customer-address">
              Billing address
            </label>
            <textarea
              id="customer-address"
              className="form-control"
              rows={2}
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="customer-city">
              City
            </label>
            <input
              id="customer-city"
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
            Create customer
          </button>
        </div>
      </div>
    </div>
  );
}
