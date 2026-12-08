import { Link } from "react-router-dom";
import { formatPrice } from "../lib/format";
import type { Shirt } from "../types";
import { ShirtVisual } from "./ShirtVisual";
import { StatusBadge } from "./StatusBadge";

export function ShirtCard({ shirt }: { shirt: Shirt }) {
  return (
    <Link to={`/shirts/${shirt.id}`} className={`shirt-card status-${shirt.status.toLowerCase()}`}>
      <ShirtVisual imageUrl={shirt.imageUrl} team={shirt.team} alt={shirt.title} />
      <div className="shirt-card-body">
        <div className="shirt-card-top">
          <span className="eyebrow">{shirt.team?.name ?? "No team"}</span>
          <StatusBadge status={shirt.status} />
        </div>
        <h3 className="shirt-card-title">{shirt.title}</h3>
        <div className="shirt-card-meta">
          <span className="chip">Size {shirt.size}</span>
          {shirt.season && <span className="chip">{shirt.season}</span>}
        </div>
        <p className="shirt-card-price">{formatPrice(shirt.price)}</p>
      </div>
    </Link>
  );
}

export function ShirtCardSkeleton() {
  return (
    <div className="shirt-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-visual" />
      <div className="shirt-card-body">
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line medium" />
      </div>
    </div>
  );
}
