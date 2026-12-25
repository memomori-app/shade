const INDENT_PX = 16
const ROW_PAD_LEFT_PX = 4

export function rowPaddingLeft(depth: number) {
  return `${depth * INDENT_PX + ROW_PAD_LEFT_PX}px`
}
