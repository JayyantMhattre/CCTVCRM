import { ROUTES } from '@/core/router/routeMap';
import { PublicSeo } from '../PublicSeo';
import { PublicAmcPlanCards } from '../components/PublicAmcPlanCards';
import { PublicPageHero } from '../components/PublicPageHero';
import { Link } from 'react-router-dom';

export default function AmcPage() {
  return (
    <>
      <PublicSeo
        title="AMC Plans"
        description="Annual maintenance contracts for CCTV systems — scheduled visits and SLA-backed support."
        path={ROUTES.public.amc}
      />
      <PublicPageHero title="Pricing" crumb="AMC Plans" />

      <div className="container-fluid py-5" style={{ marginBottom: 75 }}>
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 600 }}>
            <h5 className="text-primary text-uppercase" style={{ letterSpacing: 5 }}>
              Pricing Plan
            </h5>
            <h1 className="display-5 mb-0">Pricing Plan For CCTV Security Services</h1>
          </div>
          <p className="text-center text-muted mb-5">
            Choose a preventive maintenance plan matched to your site size and uptime requirements.
          </p>
          <PublicAmcPlanCards variant="page" />
        </div>
      </div>

      <div className="container-fluid bg-offer my-5 py-5">
        <div className="container py-5">
          <div className="row gx-5 justify-content-center">
            <div className="col-lg-7 text-center">
              <h1 className="display-5 text-white mb-4">Need a custom AMC package?</h1>
              <p className="text-white mb-4">
                Tell us about your cameras and sites — we will recommend the right visit frequency and SLA.
              </p>
              <Link to={ROUTES.public.amcInquiry} className="btn btn-primary py-3 px-5 me-3">
                AMC Inquiry
              </Link>
              <Link to={ROUTES.public.contact} className="btn btn-secondary py-3 px-5">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
