import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { leadsApi } from '../api';
import type { LeadSource } from '../types';
import { PageHeader } from '@/shared/components/PageHeader';
import { AlertMessage } from '@/shared/components/AlertMessage';
import { useApiError } from '@/shared/hooks/useApiError';
import { useToast } from '@/shared/ui/toast/useToast';
import { ROUTES } from '@/core/router/routeMap';

const SOURCES: readonly LeadSource[] = ['Manual', 'WebsiteContact', 'AmcInquiry', 'GetQuote'];

export default function LeadCreatePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { extractMessage } = useApiError();
  const [contactName, setContactName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [requirementSummary, setRequirementSummary] = useState('');
  const [source, setSource] = useState<LeadSource>('Manual');

  const createMutation = useMutation({
    mutationFn: () =>
      leadsApi.create({
        contactName: contactName.trim(),
        organizationName: organizationName.trim() || null,
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        address: address.trim() || null,
        requirementSummary: requirementSummary.trim() || null,
        source,
      }),
    onSuccess: (lead) => {
      toast.success('Lead created');
      void navigate(ROUTES.cctv.admin.leadDetail.replace(':leadId', lead.id));
    },
  });

  const canSubmit =
    contactName.trim().length > 0 &&
    email.trim().length > 0 &&
    phone.trim().length > 0 &&
    city.trim().length > 0;

  return (
    <div>
      <PageHeader title="New lead" subtitle="Add a lead to the sales pipeline">
        <Link to={ROUTES.cctv.admin.leads} className="btn btn-outline-secondary btn-sm">
          Back to leads
        </Link>
      </PageHeader>

      {createMutation.error && (
        <AlertMessage message={extractMessage(createMutation.error)} variant="danger" />
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="lead-contact">
                Contact name *
              </label>
              <input
                id="lead-contact"
                className="form-control"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="lead-org">
                Organization
              </label>
              <input
                id="lead-org"
                className="form-control"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
              />
            </div>
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="lead-email">
                Email *
              </label>
              <input
                id="lead-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="lead-phone">
                Phone *
              </label>
              <input
                id="lead-phone"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="lead-city">
                City *
              </label>
              <input
                id="lead-city"
                className="form-control"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="lead-source">
                Source
              </label>
              <select
                id="lead-source"
                className="form-select"
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="lead-address">
              Address
            </label>
            <textarea
              id="lead-address"
              className="form-control"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="lead-requirements">
              Requirements
            </label>
            <textarea
              id="lead-requirements"
              className="form-control"
              rows={3}
              value={requirementSummary}
              onChange={(e) => setRequirementSummary(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={createMutation.isPending || !canSubmit}
            onClick={() => createMutation.mutate()}
          >
            Create lead
          </button>
        </div>
      </div>
    </div>
  );
}
