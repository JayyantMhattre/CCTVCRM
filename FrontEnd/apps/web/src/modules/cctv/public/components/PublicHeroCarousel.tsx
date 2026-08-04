import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/core/router/routeMap';
import { PUBLIC_HERO_SLIDES } from '../content';

/** Bootstrap-style carousel implemented in React (no jQuery / Bootstrap JS). */
export function PublicHeroCarousel() {
  const [active, setActive] = useState(0);
  const slides = PUBLIC_HERO_SLIDES;
  const lastIndex = slides.length - 1;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current >= lastIndex ? 0 : current + 1));
    }, 6000);
    return () => window.clearInterval(timer);
  }, [lastIndex]);

  return (
    <div className="container-fluid p-0 mb-5">
      <div className="carousel slide carousel-fade">
        <div className="carousel-indicators">
          {slides.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              className={index === active ? 'active' : undefined}
              aria-current={index === active}
              aria-label={`Slide ${index + 1}`}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
        <div className="carousel-inner">
          {slides.map((slide, index) => (
            <div
              key={slide.image}
              className={`carousel-item${index === active ? ' active' : ''}`}
              style={{ display: index === active ? 'block' : 'none' }}
            >
              <img className="w-100" src={slide.image} alt={slide.title} />
              <div className="carousel-caption d-flex flex-column align-items-center justify-content-center">
                <div className="p-3" style={{ maxWidth: 900 }}>
                  <h5 className="text-white text-uppercase">{slide.eyebrow}</h5>
                  <h1 className="display-1 text-white mb-md-4">{slide.title}</h1>
                  <Link to={ROUTES.public.getQuote} className="btn btn-primary py-md-3 px-md-5 me-3">
                    Get Quote
                  </Link>
                  <Link to={ROUTES.public.contact} className="btn btn-secondary py-md-3 px-md-5">
                    Contact Us
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button
          className="carousel-control-prev"
          type="button"
          onClick={() => setActive((current) => (current <= 0 ? lastIndex : current - 1))}
        >
          <span className="carousel-control-prev-icon" aria-hidden="true" />
          <span className="visually-hidden">Previous</span>
        </button>
        <button
          className="carousel-control-next"
          type="button"
          onClick={() => setActive((current) => (current >= lastIndex ? 0 : current + 1))}
        >
          <span className="carousel-control-next-icon" aria-hidden="true" />
          <span className="visually-hidden">Next</span>
        </button>
      </div>
    </div>
  );
}
