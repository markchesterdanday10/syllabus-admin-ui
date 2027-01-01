import { SortDirection } from '../../core/models';

export interface TableColumn<T> {
  /** Also the API's `sort` value when the column is sortable. */
  key: string;
  header: string;
  /** Cell text, and what is exported. */
  value: (row: T) => string;
  sortable?: boolean;
  /** For numbers. */
  align?: 'end';
  /** Router path the cell links to. Null shows plain text. */
  link?: (row: T) => string | null;
}

/** A select above the table. `key` is the name of the API's query parameter. */
export interface TableFilter {
  key: string;
  label: string;
  options: readonly { value: string; label: string }[];
}

export interface TableQuery {
  /** 1-based. */
  page: number;
  pageSize: number;
  sort: string;
  /** Always sent: the API's default direction does not depend on `sort`. */
  direction: SortDirection;
  search?: string;
  /** Only the filters that are set. */
  filters: Readonly<Record<string, string>>;
}

export interface TableConfig<T> {
  columns: readonly TableColumn<T>[];
  filters?: readonly TableFilter[];
  defaultSort: { key: string; direction: SortDirection };
}
