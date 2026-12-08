import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Pagination } from "../components/Pagination";
import { ShirtCard, ShirtCardSkeleton } from "../components/ShirtCard";
import { Spinner } from "../components/ui/Spinner";
import { EmptyState, ErrorState } from "../components/ui/StateMessage";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useShirtList } from "../hooks/useShirts";
import { useTeams } from "../hooks/useTeams";
import {
  DEFAULT_SORT,
  PAGE_SIZE,
  SHIRT_SIZES,
  SHIRT_STATUSES,
  SORT_OPTIONS,
  STATUS_LABELS,
  type SortKey,
} from "../lib/constants";
import type { ShirtListParams, ShirtSize, ShirtStatus } from "../types";

const isStatus = (value: string | null): value is ShirtStatus =>
  SHIRT_STATUSES.includes(value as ShirtStatus);
const isSize = (value: string | null): value is ShirtSize =>
  SHIRT_SIZES.includes(value as ShirtSize);
const isSortKey = (value: string | null): value is SortKey =>
  value !== null && value in SORT_OPTIONS;

export default function ShirtListPage() {
  // All filters live in the URL (?q=&status=&size=&team=&sort=&page=)
  // so they survive a refresh and work with the browser back button.
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const search = searchParams.get("q") ?? "";
  const statusParam = searchParams.get("status");
  const sizeParam = searchParams.get("size");
  const sortParam = searchParams.get("sort");
  const status = isStatus(statusParam) ? statusParam : undefined;
  const size = isSize(sizeParam) ? sizeParam : undefined;
  const teamId = searchParams.get("team") ?? "";
  const sort: SortKey = isSortKey(sortParam) ? sortParam : DEFAULT_SORT;

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  // Message passed from the detail page after deleting a shirt.
  const flash = (location.state as { flash?: string } | null)?.flash;

  const updateParams = useCallback(
    (changes: Record<string, string | null>, resetPage = true) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          if (resetPage) next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // Push the debounced search text into the URL (only when it actually changes).
  const lastAppliedSearch = useRef(debouncedSearch);
  useEffect(() => {
    if (debouncedSearch === lastAppliedSearch.current) return;
    lastAppliedSearch.current = debouncedSearch;
    updateParams({ q: debouncedSearch.trim() || null });
  }, [debouncedSearch, updateParams]);

  const params: ShirtListParams = {
    page,
    pageSize: PAGE_SIZE,
    search: search || undefined,
    status,
    size,
    teamId: teamId || undefined,
    sortBy: SORT_OPTIONS[sort].sortBy,
    sortOrder: SORT_OPTIONS[sort].sortOrder,
  };

  const shirtsQuery = useShirtList(params);
  const teamsQuery = useTeams();

  // If the current page no longer exists (e.g. after deleting), go to the last one.
  const totalPages = shirtsQuery.data?.pagination.totalPages ?? 0;
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      updateParams({ page: String(totalPages) }, false);
    }
  }, [page, totalPages, updateParams]);

  const hasFilters = Boolean(search || status || size || teamId);

  function clearFilters() {
    setSearchInput("");
    lastAppliedSearch.current = "";
    updateParams({ q: null, status: null, size: null, team: null });
  }

  function goToPage(nextPage: number) {
    updateParams({ page: nextPage > 1 ? String(nextPage) : null }, false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  let content: ReactNode;
  if (shirtsQuery.isPending) {
    content = (
      <div className="shirt-grid" aria-busy="true">
        {Array.from({ length: 6 }, (_, index) => (
          <ShirtCardSkeleton key={index} />
        ))}
      </div>
    );
  } else if (shirtsQuery.isError) {
    content = (
      <ErrorState
        title="Could not load your shirts"
        description={shirtsQuery.error.message}
        onRetry={() => void shirtsQuery.refetch()}
      />
    );
  } else if (shirtsQuery.data.data.length === 0) {
    content = hasFilters ? (
      <EmptyState
        title="No shirts match your filters"
        description="Try another search term or remove some filters."
        action={
          <button type="button" className="btn btn-secondary" onClick={clearFilters}>
            Clear filters
          </button>
        }
      />
    ) : (
      <EmptyState
        title="Your inventory is empty"
        description="Add your first football shirt to start selling."
        action={
          <Link to="/shirts/new" className="btn btn-primary">
            + Add your first shirt
          </Link>
        }
      />
    );
  } else {
    const { data: shirts, pagination } = shirtsQuery.data;
    const from = (pagination.page - 1) * pagination.pageSize + 1;
    const to = from + shirts.length - 1;
    content = (
      <>
        <p className="results-summary" aria-live="polite">
          Showing {from}-{to} of {pagination.total} shirt{pagination.total === 1 ? "" : "s"}
          {shirtsQuery.isFetching && <Spinner size="sm" />}
        </p>
        <div className={`shirt-grid${shirtsQuery.isPlaceholderData ? " is-stale" : ""}`}>
          {shirts.map((shirt) => (
            <ShirtCard key={shirt.id} shirt={shirt} />
          ))}
        </div>
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={goToPage}
        />
      </>
    );
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>My shirts</h1>
          <p className="muted">
            Your football shirt inventory: search, filter and manage every listing.
          </p>
        </div>
        <Link to="/shirts/new" className="btn btn-primary">
          + Add shirt
        </Link>
      </div>

      {flash && (
        <div className="alert alert-success" role="status">
          <span>{flash}</span>
          <button
            type="button"
            className="alert-close"
            aria-label="Dismiss"
            onClick={() =>
              navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
            }
          >
            ×
          </button>
        </div>
      )}

      <div className="toolbar" role="search">
        <input
          type="search"
          className="toolbar-search"
          placeholder="Search by title, team, season..."
          aria-label="Search shirts"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <select
          aria-label="Filter by status"
          value={status ?? ""}
          onChange={(e) => updateParams({ status: e.target.value || null })}
        >
          <option value="">All statuses</option>
          {SHIRT_STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by size"
          value={size ?? ""}
          onChange={(e) => updateParams({ size: e.target.value || null })}
        >
          <option value="">All sizes</option>
          {SHIRT_SIZES.map((value) => (
            <option key={value} value={value}>
              Size {value}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by team"
          value={teamId}
          onChange={(e) => updateParams({ team: e.target.value || null })}
        >
          <option value="">All teams</option>
          {(teamsQuery.data ?? []).map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort shirts"
          value={sort}
          onChange={(e) =>
            updateParams({ sort: e.target.value === DEFAULT_SORT ? null : e.target.value })
          }
        >
          {(Object.keys(SORT_OPTIONS) as SortKey[]).map((key) => (
            <option key={key} value={key}>
              {SORT_OPTIONS[key].label}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button type="button" className="btn btn-ghost" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {content}
    </section>
  );
}
