import { ROUTES } from '@/core/router/routeMap';
import { InquiryForm } from '../components/InquiryForm';
import { PublicSeo } from '../PublicSeo';
import { PUBLIC_BRAND } from '../content';
import { PublicPageHero } from '../components/PublicPageHero';

export default function ContactPage() {
  return (
    <>
      <PublicSeo
        title="Contact Us"
        description={`Contact ${PUBLIC_BRAND.name} for CCTV and AMC enquiries.`}
        path={ROUTES.public.contact}
      />
      <PublicPageHero title="Contact" crumb="Contact Us" />

      <div className="container-fluid py-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-4">
              <div className="bg-light rounded p-5 h-100 border-bottom border-5 border-primary">
                <h5 className="text-primary text-uppercase mb-4" style={{ letterSpacing: 5 }}>
                  Get In Touch
                </h5>
                <p className="mb-3">
                  <i className="bi bi-geo-alt text-primary me-2" />
                  {PUBLIC_BRAND.address}
                </p>
                <p className="mb-3">
                  <i className="bi bi-envelope-open text-primary me-2" />
                  {PUBLIC_BRAND.email}
                </p>
                <p className="mb-0">
                  <i className="bi bi-telephone text-primary me-2" />
                  {PUBLIC_BRAND.phone}
                </p>
              </div>
            </div>
            <div className="col-lg-8">
              <div className="public-form-card card">
                <div className="card-body p-4 p-md-5">
                  <h2 className="h4 mb-4">Send us a message</h2>
                  <InquiryForm inquiryType="Contact" sourcePage="/contact" submitLabel="Send message" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
