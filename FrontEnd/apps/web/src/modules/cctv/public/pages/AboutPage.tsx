import { Link } from 'react-router-dom';
import { PublicSeo } from '../PublicSeo';
import { PUBLIC_BRAND, PUBLIC_STATS, PUBLIC_WHY_CHOOSE } from '../content';
import { ROUTES } from '@/core/router/routeMap';
import { PublicPageHero } from '../components/PublicPageHero';

export default function AboutPage() {
  return (
    <>
      <PublicSeo
        title="About Us"
        description="Learn about Aarvii Technologies — CCTV specialists serving businesses across India."
        path={ROUTES.public.about}
      />
      <PublicPageHero title="About Us" crumb="About" />

      <div className="container-fluid py-5">
        <div className="container">
          <div className="row gx-5">
            <div className="col-lg-5 mb-5 mb-lg-0" style={{ minHeight: 500 }}>
              <div className="position-relative h-100">
                <img
                  className="position-absolute w-100 h-100 rounded"
                  src="/theme/img/about.jpg"
                  alt={`About ${PUBLIC_BRAND.name}`}
                  style={{ objectFit: 'cover' }}
                />
              </div>
            </div>
            <div className="col-lg-7">
              <div className="mb-4">
                <h5 className="text-primary text-uppercase" style={{ letterSpacing: 5 }}>
                  About Us
                </h5>
                <h1 className="display-5 mb-0">We Offer Quality CCTV Systems &amp; Services</h1>
              </div>
              <h4 className="text-body fst-italic mb-4">{PUBLIC_BRAND.tagline}</h4>
              <p className="mb-4">
                {PUBLIC_BRAND.name} helps organisations design, deploy, and maintain CCTV systems with
                predictable annual maintenance contracts and responsive support.
              </p>
              <p className="mb-4">
                From greenfield installations to multi-site AMC rollouts, we combine skilled engineers,
                structured visit reporting, and a customer portal for tickets, invoices, and service history.
              </p>
              <div className="row g-3">
                {PUBLIC_WHY_CHOOSE.map((item) => (
                  <div key={item.title} className="col-md-4">
                    <div className="bg-light border-bottom border-5 border-primary rounded p-4 h-100">
                      <h5 className="text-primary">{item.title}</h5>
                      <p className="mb-0 small">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Link to={ROUTES.public.getQuote} className="btn btn-primary py-3 px-5 me-3">
                  Get Quote
                </Link>
                <Link to={ROUTES.public.contact} className="btn btn-secondary py-3 px-5">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>

          <div className="row g-4 mt-5 text-center">
            {PUBLIC_STATS.map((stat) => (
              <div key={stat.label} className="col-6 col-md-3">
                <div className="bg-light rounded p-4 h-100 border-bottom border-5 border-primary">
                  <div className="display-6 text-primary fw-bold">{stat.value}</div>
                  <div className="text-uppercase small">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
