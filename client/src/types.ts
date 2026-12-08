import type { ShirtSize, ShirtStatus, SortField, SortOrder } from "./lib/constants";

export type { ShirtSize, ShirtStatus };

export interface Team {
  id: string;
  name: string;
  country: string | null;
  primaryColor: string;
  secondaryColor: string;
}

export interface Shirt {
  id: string;
  title: string;
  description: string | null;
  status: ShirtStatus;
  size: ShirtSize;
  price: number;
  season: string | null;
  imageUrl: string | null;
  teamId: string | null;
  team: Team | null;
  createdAt: string;
  updatedAt: string;
}

/** Body sent to POST /api/shirts and PUT /api/shirts/:id */
export interface ShirtInput {
  title: string;
  description: string | null;
  status: ShirtStatus;
  size: ShirtSize;
  price: number;
  season: string | null;
  imageUrl: string | null;
  teamId: string | null;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
}

export interface ShirtListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: ShirtStatus;
  size?: ShirtSize;
  teamId?: string;
  sortBy: SortField;
  sortOrder: SortOrder;
}

export interface TeamInput {
  name: string;
  country: string | null;
  primaryColor: string;
  secondaryColor: string;
}

export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export interface Session {
  user: SessionUser;
  expires: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}
