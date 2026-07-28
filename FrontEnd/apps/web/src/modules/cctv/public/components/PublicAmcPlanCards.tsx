import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { publicAmcApi } from '../publicAmcApi';
import { ROUTES } from '@/core/router/routeMap';
import { Spinner } from '@/shared/components/Spinner';

interface PublicAmcPlanCardsProps {
  /** Compact cards for the home page; full cards on the AMC page. */
  variant?: 'home' | 'page';
}

export function PublicAmcPlanCards({ variant = 'page' }: PublicAmcPlanCardsProps) {
  const { data: plans = [], isLoading, error } = useQuery({
    queryKey: ['cctv', 'public', 'amc-plans'],
    queryFn: () => publicAmcApi.list(),
  });

  if (isLoading) {
    return (
      <div className="py-4 text-center">
        <Spinner />
      </div>
    );
  }

  if (error || plans.length === 0) {
    return (
      <div className="alert alert-light border mb-0">
        {error
          ? 'Unable to load AMC plans right now. Please try again later or contact us.'
          : 'No AMC plans are published yet. Check back soon or send an inquiry.'}
      </div>
    );
  }

  return (
    <div className="row g-4">
      {plans.map((plan) => (
        <div key={plan.id} className={variant === 'home' ? 'col-md-4' : 'col-lg-4'}>
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column">
              <div className="text-muted small mb-1">{plan.planCode}</div>
              <h2 className={variant === 'home' ? 'h5 fw-semibold' : 'h5 fw-semibold'}>{plan.name}</h2>
              <div className="badge bg-primary-subtle text-primary mb-2 align-self-start">
                {plan.visitFrequencyPerYear} visit{plan.visitFrequencyPerYear !== 1 ? 's' : ''} / year
              </div>
              {plan.description ? (
                <p className="small text-muted">{plan.description}</p>
              ) : null}
              {plan.includedServices.length > 0 ? (
                <ul className="small ps-3 flex-grow-1">
                  {plan.includedServices.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="small text-muted flex-grow-1">{plan.slaTerms}</p>
              )}
              <div className="fw-semibold small mb-2">
                From {plan.price.toLocaleString()}
              </div>
              <Link
                to={ROUTES.public.amcInquiry}
                className={`btn btn-outline-primary mt-auto${variant === 'home' ? ' btn-sm' : ''}`}
              >
                {variant === 'home' ? 'Enquire' : 'AMC inquiry'}
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
