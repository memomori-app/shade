import { skeletonStatus } from '@memomori-app/shade/core/lib/skeleton-status'

const COLUMN_WIDTHS = [9, 16, 7, 12, 20]
const ROWS = 24

export function CsvSkeleton() {
  return (
    <div
      {...skeletonStatus}
      className="skeleton-enter skeleton-sweep pointer-events-none min-h-0 w-full flex-1 overflow-hidden bg-surface text-sm"
    >
      <CsvSkeletonRow row={0} />
      {Array.from({ length: ROWS }, (_, index) => (
        <CsvSkeletonRow key={index} row={index + 1} />
      ))}
    </div>
  )
}

function CsvSkeletonRow({ row }: { row: number }) {
  const header = row === 0
  return (
    <div className={header ? 'flex h-8.25' : 'flex h-7'}>
      <div
        className={header ? 'shrink-0 border-b border-line' : 'shrink-0'}
        style={{ width: 'calc(3ch + 1rem)' }}
      />
      {COLUMN_WIDTHS.map((width, column) => (
        <div
          key={column}
          className="flex shrink-0 items-center border-b border-l border-line px-2"
          style={{ width: `calc(${width}ch + 1rem)` }}
        >
          <span
            className="skeleton-bar h-2.5"
            style={{
              width: header
                ? '60%'
                : `${50 + ((row * 3 + column * 5) % 5) * 10}%`,
            }}
          />
        </div>
      ))}
    </div>
  )
}
