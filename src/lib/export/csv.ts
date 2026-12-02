// A small CSV writer for the data export (RFC 4180). Estonian Excel expects
// a semicolon between columns, because the comma is the decimal separator.

export const CSV_DELIMITER = ";";

// Spreadsheets run a cell that starts with one of these as a formula, so a
// label like "=HYPERLINK(...)" could do things when the file is opened.
// Such a cell gets a leading apostrophe and is shown as plain text.
const FORMULA_START = /^[=+\-@\t\r]/;

export function plainCell(cell: string): string {
  return FORMULA_START.test(cell) ? `'${cell}` : cell;
}

// A cell is quoted when it holds the delimiter, a quote or a line break;
// quotes inside are doubled.
function quote(cell: string, delimiter: string): string {
  if (!cell.includes(delimiter) && !/["\r\n]/.test(cell)) return cell;
  return `"${cell.replace(/"/g, '""')}"`;
}

// Lines end with CRLF, the CSV standard, also after the last line.
export function toCsv(rows: readonly (readonly string[])[], delimiter = CSV_DELIMITER): string {
  return rows.map((row) => row.map((cell) => quote(plainCell(cell), delimiter)).join(delimiter) + "\r\n").join("");
}
