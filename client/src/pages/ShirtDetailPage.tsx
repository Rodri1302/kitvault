import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ApiError } from "../api/client";
import { ShirtVisual } from "../components/ShirtVisual";
import { StatusBadge } from "../components/StatusBadge";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { LoadingState } from "../components/ui/Spinner";
import { ErrorState } from "../components/ui/StateMessage";
import { shirtKeys, useDeleteShirt, useShirt, useUpdateShirtStatus } from "../hooks/useShirts";
import { SHIRT_STATUSES, STATUS_LABELS } from "../lib/constants";
import { formatDate, formatPrice } from "../lib/format";
import type { ShirtStatus } from "../types";

export default function ShirtDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const shirtQuery = useShirt(id);
  const deleteMutation = useDeleteShirt();
  const statusMutation = useUpdateShirtStatus(id);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (shirtQuery.isPending) {
    return <LoadingState label="Loading shirt..." />;
  }

  if (shirtQuery.isError) {
    const error = shirtQuery.error;
    const status = error instanceof ApiError ? error.status : 0;
    return (
      <ErrorState
        title={
          status === 404
            ? "Shirt not found"
            : status === 403
              ? "Access denied"
              : "Could not load this shirt"
        }
        description={
          status === 404
            ? "It may have been deleted."
            : status === 403
              ? "This shirt belongs to another user."
              : error.message
        }
        onRetry={status === 404 || status === 403 ? undefined : () => void shirtQuery.refetch()}
        action={
          <Link to="/shirts" className="btn btn-primary">
            Back to my shirts
          </Link>
        }
      />
    );
  }

  const shirt = shirtQuery.data;

  function handleDelete() {
    deleteMutation.mutate(shirt.id, {
      onSuccess: () => {
        setConfirmOpen(false);
        navigate("/shirts", { replace: true, state: { flash: `"${shirt.title}" was deleted.` } });
        queryClient.removeQueries({ queryKey: shirtKeys.detail(shirt.id) });
      },
    });
  }

  return (
    <section className="page">
      <Link to="/shirts" className="back-link">
        ← Back to my shirts
      </Link>

      <article className="detail card">
        <ShirtVisual imageUrl={shirt.imageUrl} team={shirt.team} alt={shirt.title} size="lg" />

        <div className="detail-body">
          <div className="detail-heading">
            <p className="eyebrow">
              {shirt.team
                ? `${shirt.team.name}${shirt.team.country ? ` · ${shirt.team.country}` : ""}`
                : "No team"}
            </p>
            <h1>{shirt.title}</h1>
            <div className="detail-price-row">
              <span className="detail-price">{formatPrice(shirt.price)}</span>
              <StatusBadge status={shirt.status} />
            </div>
          </div>

          <dl className="detail-list">
            <div>
              <dt>Size</dt>
              <dd>{shirt.size}</dd>
            </div>
            <div>
              <dt>Season</dt>
              <dd>{shirt.season ?? "-"}</dd>
            </div>
            <div>
              <dt>Added</dt>
              <dd>{formatDate(shirt.createdAt)}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{formatDate(shirt.updatedAt)}</dd>
            </div>
          </dl>

          <div className="detail-description">
            <h2>Description</h2>
            <p className={shirt.description ? "" : "muted"}>
              {shirt.description ?? "No description."}
            </p>
          </div>

          <div className="quick-status">
            <label htmlFor="quick-status">Quick status change</label>
            <select
              id="quick-status"
              value={shirt.status}
              onChange={(event) => statusMutation.mutate(event.target.value as ShirtStatus)}
            >
              {SHIRT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            {statusMutation.isError && (
              <span className="field-error" role="alert">
                Could not update the status: {statusMutation.error.message}
              </span>
            )}
          </div>

          <div className="detail-actions">
            <Link to={`/shirts/${shirt.id}/edit`} className="btn btn-primary">
              Edit
            </Link>
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => {
                deleteMutation.reset();
                setConfirmOpen(true);
              }}
            >
              Delete
            </button>
          </div>
        </div>
      </article>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this shirt?"
        message={`"${shirt.title}" will be permanently removed from your inventory. This cannot be undone.`}
        confirmLabel="Delete"
        busy={deleteMutation.isPending}
        error={deleteMutation.isError ? deleteMutation.error.message : null}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
}
