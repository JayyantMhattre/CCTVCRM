import { Link } from 'react-router-dom';
import { ROUTES } from '@/core/router/routeMap';
import { PublicSeo } from '../PublicSeo';
import {
  PUBLIC_BRAND,
  PUBLIC_SERVICES,
  PUBLIC_STATS,
  PUBLIC_TESTIMONIALS,
  PUBLIC_WHY_CHOOSE,
} from '../content';
import { PublicAmcPlanCards } from '../components/PublicAmcPlanCards';
import { PublicHeroCarousel } from '../components/PublicHeroCarousel';

export default function HomePage() {
  return (
    <>
      <PublicSeo
        title="Home"
        description="Aarvii Technologies — CCTV installation, AMC, and maintenance services for businesses."
        path={ROUTES.public.home}
      />

      <PublicHeroCarousel />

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
                <h1 className="display-5 mb-0">Quality CCTV Systems &amp; Services</h1>
              </div>
              <h4 className="text-body fst-italic mb-4">{PUBLIC_BRAND.tagline}</h4>
              <p className="mb-4">
                {PUBLIC_BRAND.name} helps organisations design, deploy, and maintain CCTV systems with
                predictable annual maintenance contracts and responsive support.
              </p>
              <div className="row g-3">
                <div className="col-sm-6">
                  <div
                    className="bg-primary d-flex flex-column justify-content-center text-center border-bottom border-5 border-secondary rounded p-3"
                    style={{ height: 200 }}
                  >
                    <i className="fa fa-star fa-4x text-white mb-4" aria-hidden="true" />
                    <h4 className="text-white mb-0">{PUBLIC_STATS[2]?.value} Years Experience</h4>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div
                    className="bg-secondary d-flex flex-column justify-content-center text-center border-bottom border-5 border-primary rounded p-3"
                    style={{ height: 200 }}
                  >
                    <i className="fa fa-award fa-4x text-white mb-4" aria-hidden="true" />
                    <h4 className="text-white mb-0">{PUBLIC_STATS[0]?.value} Installations</h4>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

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
              <div key={service.title} className="col-lg-3 col-md-6">
                <div className="service-item bg-light border-bottom border-5 border-primary rounded h-100">
                  <div className="position-relative p-5">
                    <i className={`${service.icon} d-block display-1 fw-normal text-secondary mb-3`} />
                    <h5 className="text-primary mb-0">CCTV</h5>
                    <h3 className="mb-3">{service.subtitle}</h3>
                    <p>{service.description}</p>
                    <Link to={ROUTES.public.services} className="text-decoration-none">
                      Read More
                      <i className="bi bi-arrow-right ms-2" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container-fluid bg-offer my-5 py-5">
        <div className="container py-5">
          <div className="row gx-5 justify-content-center">
            <div className="col-lg-7 text-center">
              <div className="text-center px-5">
                <h1 className="display-5 text-white mb-4">Why Choose {PUBLIC_BRAND.name}?</h1>
                <p className="text-white mb-4">
                  {PUBLIC_WHY_CHOOSE.map((item) => item.title).join(' · ')}
                </p>
                <Link to={ROUTES.public.getQuote} className="btn btn-primary py-3 px-5 me-3">
                  Get Quote
                </Link>
                <Link to={ROUTES.public.amc} className="btn btn-secondary py-3 px-5">
                  View AMC Plans
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 600 }}>
            <h5 className="text-primary text-uppercase" style={{ letterSpacing: 5 }}>
              Pricing Plan
            </h5>
            <h1 className="display-5 mb-0">AMC Plans For CCTV Security</h1>
          </div>
          <PublicAmcPlanCards variant="home" />
        </div>
      </div>

      <div className="container-fluid py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 600 }}>
            <h5 className="text-primary text-uppercase" style={{ letterSpacing: 5 }}>
              Testimonial
            </h5>
            <h1 className="display-5 mb-0">What People Say About Our Services</h1>
          </div>
          <div className="row g-4">
            {PUBLIC_TESTIMONIALS.map((item) => (
              <div key={item.author} className="col-lg-4">
                <div className="text-center pb-4 testimonial-card">
                  <img
                    className="img-fluid mx-auto rounded-circle"
                    src={item.image}
                    alt={item.author}
                    style={{ width: 100, height: 100, objectFit: 'cover' }}
                  />
                  <div className="testimonial-text bg-light rounded p-4">
                    <p className="mt-5">{item.quote}</p>
                    <h4 className="text-truncate">{item.author}</h4>
                    <i>{item.company}</i>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to={ROUTES.public.testimonials} className="btn btn-outline-primary">
              More testimonials
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
