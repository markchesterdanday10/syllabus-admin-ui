/** A spreadsheet runs a cell that starts with one of these as a formula. */
export const FORMULA_START = /^[=+\-@\t\r\n]/;

/** Without this mark, Excel does not read the file as UTF-8 and garbles names such as "Peña". */
export const BYTE_ORDER_MARK = '\uFEFF';
