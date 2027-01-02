export type NotebookCellKind = 'code' | 'text'

export type NotebookCellState = 'idle' | 'waiting' | 'running'

export type NotebookCellActions = {
  onAdd?: (kind: NotebookCellKind) => void
  onMove?: (by: -1 | 1) => void
  onChangeKind?: (kind: NotebookCellKind) => void
  onDelete?: () => void
}
