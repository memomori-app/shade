export type CellPlace = { row: number; column: number }

export const same = (a: CellPlace, b: CellPlace) =>
  a.row === b.row && a.column === b.column

export type CellSelection = {
  anchor: CellPlace
  head: CellPlace
  typing: boolean
  caret?: number
  whole?: 'rows' | 'table'
  tabbedFrom?: number
}

export type CellBlock = {
  top: number
  bottom: number
  left: number
  right: number
}

export const blockOf = ({ anchor, head }: CellSelection): CellBlock => ({
  top: Math.min(anchor.row, head.row),
  bottom: Math.max(anchor.row, head.row),
  left: Math.min(anchor.column, head.column),
  right: Math.max(anchor.column, head.column),
})

export const inBlock = (
  { top, bottom, left, right }: CellBlock,
  { row, column }: CellPlace,
) => row >= top && row <= bottom && column >= left && column <= right

export const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index)

export const clamp = (value: number, length: number) =>
  Math.max(0, Math.min(value, length - 1))

export function clampSelection(
  selection: CellSelection,
  rowCount: number,
  columnCount: number,
): CellSelection {
  const fit = ({ row, column }: CellPlace) => ({
    row: clamp(row, rowCount),
    column: clamp(column, columnCount),
  })
  return {
    ...selection,
    anchor: fit(selection.anchor),
    head: fit(selection.head),
  }
}
