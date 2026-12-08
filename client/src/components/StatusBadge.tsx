import { STATUS_LABELS } from "../lib/constants";
import type { ShirtStatus } from "../types";

export function StatusBadge({ status }: { status: ShirtStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{STATUS_LABELS[status]}</span>;
}
