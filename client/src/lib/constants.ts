export const SHIRT_STATUSES = ["AVAILABLE", "RESERVED", "SOLD"] as const;
export const SHIRT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export type ShirtStatus = (typeof SHIRT_STATUSES)[number];
export type ShirtSize = (typeof SHIRT_SIZES)[number];

export const STATUS_LABELS: Record<ShirtStatus, string> = {
  AVAILABLE: "For sale",
  RESERVED: "Reserved",
  SOLD: "Sold",
};

export type SortField = "createdAt" | "updatedAt" | "price" | "title";
export type SortOrder = "asc" | "desc";

/** Sort options shown in the list view (key is stored in the URL as ?sort=...). */
export const SORT_OPTIONS = {
  newest: { label: "Newest first", sortBy: "createdAt", sortOrder: "desc" },
  oldest: { label: "Oldest first", sortBy: "createdAt", sortOrder: "asc" },
  "price-asc": { label: "Price: low to high", sortBy: "price", sortOrder: "asc" },
  "price-desc": { label: "Price: high to low", sortBy: "price", sortOrder: "desc" },
  "title-asc": { label: "Title: A to Z", sortBy: "title", sortOrder: "asc" },
  updated: { label: "Recently updated", sortBy: "updatedAt", sortOrder: "desc" },
} as const satisfies Record<string, { label: string; sortBy: SortField; sortOrder: SortOrder }>;

export type SortKey = keyof typeof SORT_OPTIONS;

export const DEFAULT_SORT: SortKey = "newest";

export const PAGE_SIZE = 9;

export const DEMO_CREDENTIALS = { email: "demo@example.com", password: "password123" };
