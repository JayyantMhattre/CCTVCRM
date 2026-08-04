import { Link } from 'react-router-dom';
import { ROUTES } from '@/core/router/routeMap';

interface PublicPageHeroProps {
  readonly title: string;
  readonly crumb?: string;
}

/** Inner-page hero banner from the SafeCam template. */
export function PublicPageHero({ title, crumb }: PublicPageHeroProps) {
  return (
    <div className="container-fluid bg-primary p-5 hero-header mb-5">
      <div className="row py-5">
        <div className="col-12 text-center">
          <h1 className="display-1 text-white mb-3">{title}</h1>
          <Link to={ROUTES.public.home} className="h4 text-white text-decoration-none">
            Home
          </Link>
          <i className="far fa-circle text-white px-2" aria-hidden="true" />
          <span className="h4 text-white">{crumb ?? title}</span>
        </div>
      </div>
    </div>
  );
}
