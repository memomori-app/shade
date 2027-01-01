import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { clsx } from 'clsx'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { useIsTouchDevice } from '@memomori-app/shade/core/hooks/use-is-compact'

const START = 3
const MAX_ROWS = 8
const MAX_COLUMNS = 12

type Cell = { row: number; column: number }

const ORIGIN: Cell = { row: 0, column: 0 }

const moves: Record<string, Cell> = {
  ArrowUp: { row: -1, column: 0 },
  ArrowDown: { row: 1, column: 0 },
  ArrowLeft: { row: 0, column: -1 },
  ArrowRight: { row: 0, column: 1 },
}

const clamp = (index: number, count: number) =>
  Math.min(count - 1, Math.max(0, index))

const grown = (reached: number, max: number) =>
  Math.min(max, Math.max(START, reached + 2))

const sizeOf = ({ row, column }: Cell) => `${row + 1} × ${column + 1}`

export function TableSizePicker({
  position,
  side,
  onSelect,
  onClose,
}: {
  position: { x: number; y: number }
  side?: 'top' | 'bottom'
  onSelect: (rows: number, cols: number) => void
  onClose: () => void
}) {
  const touch = useIsTouchDevice()
  const grid = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<Cell | null>(null)
  const [reached, setReached] = useState(ORIGIN)
  const current = active ?? ORIGIN
  const rows = touch ? MAX_ROWS : grown(reached.row, MAX_ROWS)
  const columns = touch ? MAX_COLUMNS : grown(reached.column, MAX_COLUMNS)

  function reach(cell: Cell) {
    setActive(cell)
    setReached((last) => ({
      row: Math.max(last.row, cell.row),
      column: Math.max(last.column, cell.column),
    }))
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    const next = {
      row: clamp(current.row + move.row, MAX_ROWS),
      column: clamp(current.column + move.column, MAX_COLUMNS),
    }
    flushSync(() => reach(next))
    const button = grid.current!.children[next.row]!.children[next.column]
    ;(button as HTMLElement).focus()
  }

  return (
    <Popover
      position={position}
      side={side}
      label="Table size"
      onClose={onClose}
    >
      <div className="flex flex-col items-center gap-1.5 p-2">
        <div
          className={clsx(
            'self-stretch min-h-4 text-center text-sm text-foreground tabular-nums',
            !active && 'invisible',
          )}
        >
          {active
            ? sizeOf(active)
            : sizeOf({ row: MAX_ROWS - 1, column: MAX_COLUMNS - 1 })}
        </div>
        <Stack
          ref={grid}
          align="center"
          onMouseLeave={() => setActive(null)}
          onKeyDown={onKeyDown}
        >
          {Array.from({ length: rows }, (_, row) => (
            <Flex key={row}>
              {Array.from({ length: columns }, (_, column) => (
                <button
                  key={column}
                  type="button"
                  aria-label={sizeOf({ row, column })}
                  tabIndex={
                    row === current.row && column === current.column ? 0 : -1
                  }
                  className={clsx(
                    'size-4 border border-line cursor-pointer outline-none pointer-coarse:size-6',
                    active &&
                      row <= active.row &&
                      column <= active.column &&
                      'bg-surface-active',
                  )}
                  onMouseEnter={() => reach({ row, column })}
                  onFocus={() => reach({ row, column })}
                  onClick={() => {
                    onSelect(row + 1, column + 1)
                    onClose()
                  }}
                />
              ))}
            </Flex>
          ))}
        </Stack>
      </div>
    </Popover>
  )
}
