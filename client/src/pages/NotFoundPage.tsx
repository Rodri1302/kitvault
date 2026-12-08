import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="full-page-center">
      <div className="state">
        <div className="state-icon" aria-hidden="true">
          🥅
        </div>
        <h1>404 - Page not found</h1>
        <p className="muted">This page is offside.</p>
        <Link to="/shirts" className="btn btn-primary">
          Go to my shirts
        </Link>
      </div>
    </div>
  );
}
