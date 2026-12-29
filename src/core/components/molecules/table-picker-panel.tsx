import { useState } from 'react'
import clsx from 'clsx'
import { Popover } from '@memomori-app/shade/core/components/atoms/popover'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const INITIAL_TABLE_GRID_SIZE = 3
const MAX_TABLE_ROWS = 8
const MAX_TABLE_COLS = 12

export function TablePickerPanel({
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
  const [hover, setHover] = useState<{ row: number; col: number } | null>(null)
  const [gridRows, setGridRows] = useState(INITIAL_TABLE_GRID_SIZE)
  const [gridCols, setGridCols] = useState(INITIAL_TABLE_GRID_SIZE)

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
            !hover && 'invisible',
          )}
        >
          {hover
            ? `${hover.row + 1} × ${hover.col + 1}`
            : `${MAX_TABLE_ROWS} × ${MAX_TABLE_COLS}`}
        </div>
        <Stack align="center" onMouseLeave={() => setHover(null)}>
          {Array.from({ length: gridRows }, (_, r) => (
            <Flex key={r}>
              {Array.from({ length: gridCols }, (_, c) => (
                <div
                  key={c}
                  className={clsx(
                    'size-4 border border-line cursor-pointer',
                    hover &&
                      r <= hover.row &&
                      c <= hover.col &&
                      'bg-surface-hover',
                  )}
                  onMouseEnter={() => {
                    setHover({ row: r, col: c })
                    if (r === gridRows - 1 && gridRows < MAX_TABLE_ROWS)
                      setGridRows((v) => v + 1)
                    if (c === gridCols - 1 && gridCols < MAX_TABLE_COLS)
                      setGridCols((v) => v + 1)
                  }}
                  onClick={() => {
                    onSelect(r + 1, c + 1)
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
