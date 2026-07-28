import { Link } from 'react-router-dom';
import { ROUTES } from '@/core/router/routeMap';
import { PublicSeo } from '../PublicSeo';
import { PublicAmcPlanCards } from '../components/PublicAmcPlanCards';

export default function AmcPage() {
  return (
    <>
      <PublicSeo
        title="AMC Plans"
        description="Annual maintenance contracts for CCTV systems — scheduled visits and SLA-backed support."
        path={ROUTES.public.amc}
      />
      <div className="container py-5">
        <h1 className="h2 fw-semibold mb-3">AMC plans</h1>
        <p className="text-muted mb-4">
          Choose a preventive maintenance plan matched to your site size and uptime requirements.
        </p>
        <PublicAmcPlanCards variant="page" />
      </div>
    </>
  );
}
