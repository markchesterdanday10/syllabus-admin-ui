import { TableColumn } from '../interface/table.interface';
import { BYTE_ORDER_MARK, FORMULA_START } from './csv.constant';

export function toCsv<T>(columns: readonly TableColumn<T>[], rows: readonly T[]): string {
  const lines = [
    columns.map(({ header }) => header),
    ...rows.map((row) => columns.map(({ value }) => value(row))),
  ];
  return BYTE_ORDER_MARK + lines.map((cells) => cells.map(toCell).join(',') + '\r\n').join('');
}

/** Rows hold what users typed, names from the open signup page included, so none may run. */
function toCell(text: string): string {
  const safe = FORMULA_START.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}
