import type { ReactNode } from "react";

interface StateMessageProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: StateMessageProps) {
  return (
    <div className="state state-empty">
      <div className="state-icon" aria-hidden="true">
        👕
      </div>
      <h2>{title}</h2>
      {description && <p className="muted">{description}</p>}
      {action && <div className="state-actions">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
  onRetry,
}: Partial<StateMessageProps> & { onRetry?: () => void }) {
  return (
    <div className="state state-error" role="alert">
      <div className="state-icon" aria-hidden="true">
        ⚠️
      </div>
      <h2>{title}</h2>
      {description && <p className="muted">{description}</p>}
      <div className="state-actions">
        {onRetry && (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            Try again
          </button>
        )}
        {action}
      </div>
    </div>
  );
}
