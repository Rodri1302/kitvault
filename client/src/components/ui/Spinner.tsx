export function Spinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return <span className={`spinner spinner-${size}`} aria-hidden="true" />;
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <Spinner size="lg" />
      <p className="muted">{label}</p>
    </div>
  );
}

export function FullPageSpinner() {
  return (
    <div className="full-page-center" role="status" aria-live="polite">
      <Spinner size="lg" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
