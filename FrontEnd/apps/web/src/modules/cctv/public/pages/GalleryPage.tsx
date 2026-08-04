import { ROUTES } from '@/core/router/routeMap';
import { PublicSeo } from '../PublicSeo';
import { PUBLIC_GALLERY } from '../content';
import { PublicPageHero } from '../components/PublicPageHero';

export default function GalleryPage() {
  return (
    <>
      <PublicSeo
        title="Gallery"
        description="Installation and AMC project gallery from Aarvii Technologies."
        path={ROUTES.public.gallery}
      />
      <PublicPageHero title="Gallery" />

      <div className="container-fluid py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 600 }}>
            <h5 className="text-primary text-uppercase" style={{ letterSpacing: 5 }}>
              Gallery
            </h5>
            <h1 className="display-5 mb-0">Recent Installations &amp; Service Work</h1>
          </div>
          <div className="row g-4">
            {PUBLIC_GALLERY.map((item) => (
              <div key={item.caption} className="col-md-6 col-lg-4">
                <div className="blog-item">
                  <div className="position-relative">
                    <img className="img-fluid w-100 rounded-top" src={item.image} alt={item.caption} />
                    <div className="blog-date">
                      <h6 className="text-white fw-bold mb-0">{item.category}</h6>
                    </div>
                  </div>
                  <div className="bg-primary rounded-bottom p-4">
                    <h3 className="h5 m-0 text-white">{item.caption}</h3>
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
