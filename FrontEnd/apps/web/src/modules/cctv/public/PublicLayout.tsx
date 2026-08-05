import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/core/router/routeMap';
import { PUBLIC_BRAND } from './content';
import { usePublicThemeAssets } from './theme/usePublicThemeAssets';
import './theme/publicTheme.css';

function navClassName({ isActive }: { isActive: boolean }): string {
  return `nav-item nav-link${isActive ? ' active' : ''}`;
}

export function PublicLayout() {
  usePublicThemeAssets();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="public-site min-vh-100 d-flex flex-column">
      <nav className="navbar navbar-expand-lg bg-white navbar-light shadow-sm py-3 py-lg-0 px-3 px-lg-0 sticky-top">
        <Link to={ROUTES.public.home} className="navbar-brand ms-lg-5">
          <h1 className="display-5 m-0 text-primary">
            AAR<span className="text-secondary">VII</span>
          </h1>
        </Link>
        <button
          className="navbar-toggler me-3"
          type="button"
          aria-controls="publicNav"
          aria-expanded={navOpen}
          aria-label="Toggle navigation"
          onClick={() => setNavOpen((open) => !open)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse${navOpen ? ' show' : ''}`} id="publicNav">
          <div className="navbar-nav ms-auto py-0">
            <NavLink to={ROUTES.public.home} className={navClassName} end>
              Home
            </NavLink>
            <NavLink to={ROUTES.public.about} className={navClassName}>
              About
            </NavLink>
            <NavLink to={ROUTES.public.services} className={navClassName}>
              Services
            </NavLink>
            <NavLink to={ROUTES.public.amc} className={navClassName}>
              AMC
            </NavLink>
            <NavLink to={ROUTES.public.gallery} className={navClassName}>
              Gallery
            </NavLink>
            <NavLink to={ROUTES.public.testimonials} className={navClassName}>
              Testimonials
            </NavLink>
            <NavLink to={ROUTES.public.getQuote} className={navClassName}>
              Get Quote
            </NavLink>
            <NavLink to={ROUTES.public.contact} className={navClassName}>
              Contact
            </NavLink>
            <NavLink to={ROUTES.login} className={navClassName}>
              Login
            </NavLink>
            <a
              href={`tel:${PUBLIC_BRAND.phone.replace(/\s/g, '')}`}
              className="nav-item nav-link nav-contact bg-secondary text-white px-4 px-lg-5 ms-lg-3"
            >
              <i className="bi bi-telephone-outbound me-2" aria-hidden="true" />
              {PUBLIC_BRAND.phone}
            </a>
          </div>
        </div>
      </nav>

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <div className="container-fluid bg-dark text-light mt-5 py-5">
        <div className="container pt-5">
          <div className="row g-5">
            <div className="col-lg-3 col-md-6">
              <h3 className="text-white mb-4">Quick Links</h3>
              <div className="d-flex flex-column justify-content-start">
                <Link className="text-light mb-2 text-decoration-none" to={ROUTES.public.home}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  Home
                </Link>
                <Link className="text-light mb-2 text-decoration-none" to={ROUTES.public.about}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  About Us
                </Link>
                <Link className="text-light mb-2 text-decoration-none" to={ROUTES.public.services}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  Our Services
                </Link>
                <Link className="text-light mb-2 text-decoration-none" to={ROUTES.public.amc}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  AMC Plans
                </Link>
                <Link className="text-light text-decoration-none" to={ROUTES.public.contact}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  Contact Us
                </Link>
              </div>
            </div>
            <div className="col-lg-3 col-md-6">
              <h3 className="text-white mb-4">Popular Links</h3>
              <div className="d-flex flex-column justify-content-start">
                <Link className="text-light mb-2 text-decoration-none" to={ROUTES.public.getQuote}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  Get Quote
                </Link>
                <Link className="text-light mb-2 text-decoration-none" to={ROUTES.public.amcInquiry}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  AMC Inquiry
                </Link>
                <Link className="text-light mb-2 text-decoration-none" to={ROUTES.public.gallery}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  Gallery
                </Link>
                <Link className="text-light mb-2 text-decoration-none" to={ROUTES.public.testimonials}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  Testimonials
                </Link>
                <Link className="text-light text-decoration-none" to={ROUTES.login}>
                  <i className="bi bi-arrow-right text-primary me-2" />
                  Customer Login
                </Link>
              </div>
            </div>
            <div className="col-lg-3 col-md-6">
              <h3 className="text-white mb-4">Get In Touch</h3>
              <p className="mb-2">
                <i className="bi bi-geo-alt text-primary me-2" />
                {PUBLIC_BRAND.address}
              </p>
              {PUBLIC_BRAND.emails.map((email) => (
                <p key={email} className="mb-2">
                  <i className="bi bi-envelope-open text-primary me-2" />
                  <a href={`mailto:${email}`} className="text-light text-decoration-none">
                    {email}
                  </a>
                </p>
              ))}
              <p className="mb-2">
                <i className="bi bi-telephone text-primary me-2" />
                <a
                  href={`tel:${PUBLIC_BRAND.phone.replace(/\s/g, '')}`}
                  className="text-light text-decoration-none"
                >
                  {PUBLIC_BRAND.phone}
                </a>
              </p>
              <p className="mb-0">
                <i className="bi bi-globe text-primary me-2" />
                <a
                  href={PUBLIC_BRAND.websiteUrl}
                  className="text-light text-decoration-none"
                  target="_blank"
                  rel="noreferrer"
                >
                  {PUBLIC_BRAND.website}
                </a>
              </p>
            </div>
            <div className="col-lg-3 col-md-6">
              <h3 className="text-white mb-4">{PUBLIC_BRAND.name}</h3>
              <p className="mb-4">{PUBLIC_BRAND.tagline}</p>
              <div className="d-flex">
                <span className="btn btn-lg btn-primary btn-lg-square rounded me-2" aria-hidden="true">
                  <i className="fab fa-twitter fw-normal" />
                </span>
                <span className="btn btn-lg btn-primary btn-lg-square rounded me-2" aria-hidden="true">
                  <i className="fab fa-facebook-f fw-normal" />
                </span>
                <span className="btn btn-lg btn-primary btn-lg-square rounded me-2" aria-hidden="true">
                  <i className="fab fa-linkedin-in fw-normal" />
                </span>
                <span className="btn btn-lg btn-primary btn-lg-square rounded" aria-hidden="true">
                  <i className="fab fa-instagram fw-normal" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="container-fluid bg-primary text-light py-4">
        <div className="container">
          <div className="row g-5">
            <div className="col-md-6 text-center text-md-start">
              <p className="mb-md-0">
                &copy;{' '}
                <Link className="text-white border-bottom" to={ROUTES.public.home}>
                  {PUBLIC_BRAND.legalName}
                </Link>
                . All Rights Reserved.
              </p>
            </div>
            <div className="col-md-6 text-center text-md-end">
              <p className="mb-0">
                Designed by{' '}
                <a className="text-white border-bottom" href="https://htmlcodex.com" rel="noreferrer" target="_blank">
                  HTML Codex
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {showBackToTop ? (
        <button
          type="button"
          className="btn btn-lg btn-secondary btn-lg-square rounded back-to-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <i className="bi bi-arrow-up" />
        </button>
      ) : null}
    </div>
  );
}
