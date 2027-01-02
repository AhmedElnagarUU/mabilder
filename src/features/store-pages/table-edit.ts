// Changes to a table of words. The first row names the columns, and every row keeps the same number of cells.
export type Table = string[][];

export function setCell(table: Table, row: number, column: number, text: string): Table {
  return table.map((cells, index) => (index === row ? cells.map((cell, place) => (place === column ? text : cell)) : cells));
}

export function addRow(table: Table): Table {
  return [...table, table[0].map(() => "")];
}

export function addColumn(table: Table): Table {
  return table.map((cells) => [...cells, ""]);
}

// Without rows there is nothing to show, so the last one takes the table with it.
export function removeRow(table: Table, row: number): Table {
  const rows = table.filter((_, index) => index !== row);
  return rows.length > 1 ? rows : [];
}

export function removeLastColumn(table: Table): Table {
  return table[0].length > 1 ? table.map((cells) => cells.slice(0, -1)) : table;
}
