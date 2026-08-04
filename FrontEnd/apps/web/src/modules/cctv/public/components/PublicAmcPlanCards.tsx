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
    <div className="row g-5">
      {plans.map((plan, index) => {
        const featured = index === 1;
        const borderClass = featured ? 'border-secondary' : 'border-primary';
        const headerClass = featured ? 'bg-secondary' : 'bg-primary';
        const buttonClass = featured ? 'btn-secondary' : 'btn-primary';

        return (
          <div key={plan.id} className="col-lg-4">
            <div className={`position-relative border ${borderClass} rounded pricing-plan h-100`}>
              <div className={`${headerClass} text-center pt-5 pb-4`}>
                <h3 className="text-white">{plan.name}</h3>
                <h1 className="display-6 text-white mb-0">
                  <small className="align-top" style={{ fontSize: 18, lineHeight: '40px' }}>
                    From{' '}
                  </small>
                  {plan.price.toLocaleString()}
                </h1>
                <div className="text-white-50 small mt-2">{plan.planCode}</div>
              </div>
              <div className="text-center py-5 px-3">
                <p className="border-bottom border-light mb-2 pb-2">
                  {plan.visitFrequencyPerYear} visit{plan.visitFrequencyPerYear !== 1 ? 's' : ''} / year
                </p>
                {(plan.includedServices.length > 0
                  ? plan.includedServices
                  : [plan.slaTerms, plan.description].filter(Boolean)
                )
                  .slice(0, 4)
                  .map((item) => (
                    <p key={item} className="border-bottom border-light mb-2 pb-2">
                      {item}
                    </p>
                  ))}
              </div>
              <Link
                to={ROUTES.public.amcInquiry}
                className={`btn ${buttonClass} py-2 px-4 position-absolute top-100 start-50 translate-middle`}
              >
                {variant === 'home' ? 'Enquire' : 'AMC Inquiry'}
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
