import { Page } from '../../core/models';
import { TableQuery } from '../interface/table.interface';

/** Rows together with the query they answer. */
export interface Loaded<T> extends Page<T> {
  query: TableQuery;
}
