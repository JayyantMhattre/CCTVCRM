import { ROUTES } from '@/core/router/routeMap';
import { PublicSeo } from '../PublicSeo';
import { PUBLIC_TESTIMONIALS } from '../content';
import { PublicPageHero } from '../components/PublicPageHero';

export default function TestimonialsPage() {
  return (
    <>
      <PublicSeo
        title="Testimonials"
        description="What customers say about Aarvii Technologies CCTV and AMC services."
        path={ROUTES.public.testimonials}
      />
      <PublicPageHero title="Testimonial" crumb="Testimonials" />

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
        </div>
      </div>
    </>
  );
}
