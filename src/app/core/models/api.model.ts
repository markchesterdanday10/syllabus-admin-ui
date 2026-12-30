export type SortDirection = 'asc' | 'desc';

/** Query parameters shared by every list endpoint. */
export interface ListQuery {
  /** 1-based. Default 1. */
  page?: number;
  /** Default 10, maximum 100. */
  pageSize?: number;
  sort?: string;
  direction?: SortDirection;
  search?: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const API_ERROR_CODES = [
  'validation-failed',
  'invalid-credentials',
  'unauthenticated',
  'forbidden',
  'not-found',
  'conflict',
  'too-many-requests',
  'internal-error',
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

/** Body of every non-2xx response. */
export interface ApiErrorBody {
  code: ApiErrorCode;
  message: string;
  /** Present with `validation-failed` and `conflict`: one message per request field. */
  fieldErrors?: Record<string, string>;
}
