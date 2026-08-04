import { Link } from 'react-router-dom';
import { ROUTES } from '@/core/router/routeMap';
import { PublicSeo } from '../PublicSeo';
import { PUBLIC_SERVICES } from '../content';
import { PublicPageHero } from '../components/PublicPageHero';

export default function ServicesPage() {
  return (
    <>
      <PublicSeo
        title="Services"
        description="CCTV installation, AMC, repair, and upgrade services from Aarvii Technologies."
        path={ROUTES.public.services}
      />
      <PublicPageHero title="Services" />

      <div className="container-fluid py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 600 }}>
            <h5 className="text-primary text-uppercase" style={{ letterSpacing: 5 }}>
              Services
            </h5>
            <h1 className="display-5 mb-0">Our Excellent CCTV Security Services</h1>
          </div>
          <div className="row g-5">
            {PUBLIC_SERVICES.map((service) => (
              <div key={service.title} className="col-lg-6">
                <div className="service-item bg-light border-bottom border-5 border-primary rounded h-100">
                  <div className="position-relative p-5">
                    <i className={`${service.icon} d-block display-1 fw-normal text-secondary mb-3`} />
                    <h5 className="text-primary mb-0">CCTV</h5>
                    <h3 className="mb-3">{service.title}</h3>
                    <p className="mb-0">{service.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-5">
            <Link to={ROUTES.public.getQuote} className="btn btn-primary py-3 px-5">
              Request a quote
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
