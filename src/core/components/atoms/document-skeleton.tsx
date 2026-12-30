import clsx from 'clsx'

export type DocumentSkeletonVariant = 'prose' | 'code'

type ProseBlock =
  | { kind: 'title' | 'heading'; width: number }
  | { kind: 'paragraph' | 'list'; lines: number[] }

const PROSE: ProseBlock[] = [
  { kind: 'title', width: 46 },
  { kind: 'paragraph', lines: [100, 96, 98, 58] },
  { kind: 'paragraph', lines: [97, 100, 74] },
  { kind: 'heading', width: 30 },
  { kind: 'list', lines: [62, 78, 44] },
  { kind: 'paragraph', lines: [100, 94, 99, 97, 36] },
]

const CODE: ([indent: number, width: number] | null)[] = [
  [0, 24],
  [0, 31],
  null,
  [0, 28],
  [1, 36],
  [1, 22],
  [2, 42],
  [2, 30],
  [1, 3],
  [1, 34],
  [0, 1],
  null,
  [0, 33],
  [1, 46],
  [2, 18],
  [1, 12],
  [0, 1],
]

const HANDOFF_MS = 100
let shownSince = 0
let hiddenAt = -Infinity

function timelineNow() {
  return Number(document.timeline.currentTime)
}

function joinTimeline(el: HTMLDivElement) {
  const now = timelineNow()
  if (now - hiddenAt > HANDOFF_MS) shownSince = now
  for (const animation of el.getAnimations({ subtree: true })) {
    if (!(animation instanceof CSSAnimation)) continue
    animation.startTime =
      animation.animationName === 'skeleton-shimmer' ? 0 : shownSince
  }
  return () => {
    hiddenAt = timelineNow()
  }
}

export function DocumentSkeleton({
  variant = 'prose',
  cover = false,
}: {
  variant?: DocumentSkeletonVariant
  cover?: boolean
}) {
  return (
    <div
      ref={joinTimeline}
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className={clsx(
        'skeleton-enter pointer-events-none select-none px-[var(--preview-pad-x,1rem)] pt-[var(--preview-pad-top,1rem)] md:px-[var(--preview-pad-x,2rem)] md:pt-[var(--preview-pad-top,2rem)]',
        cover && 'absolute inset-0 z-10 overflow-hidden bg-surface',
      )}
    >
      {variant === 'code' ? <CodeLines /> : <ProseLines />}
    </div>
  )
}

function ProseLines() {
  return (
    <div aria-hidden className="flex flex-col gap-5">
      {PROSE.map((block, index) => {
        switch (block.kind) {
          case 'title':
            return (
              <div key={index} className="flex h-12 items-center">
                <Bar width={block.width} className="h-7" />
              </div>
            )
          case 'heading':
            return (
              <div key={index} className="flex h-9 items-end pb-1.5">
                <Bar width={block.width} className="h-5" />
              </div>
            )
          case 'paragraph':
            return (
              <div key={index}>
                {block.lines.map((width, line) => (
                  <div key={line} className="flex h-7 items-center">
                    <Bar width={width} className="h-3" />
                  </div>
                ))}
              </div>
            )
          case 'list':
            return (
              <div key={index}>
                {block.lines.map((width, line) => (
                  <div key={line} className="flex h-7 items-center gap-3 pl-1">
                    <span className="skeleton-bar size-1.5 shrink-0 rounded-full" />
                    <Bar width={width} className="h-3" />
                  </div>
                ))}
              </div>
            )
        }
      })}
    </div>
  )
}

function CodeLines() {
  return (
    <div aria-hidden className="font-mono text-sm">
      {CODE.map((line, index) => (
        <div key={index} className="flex h-6 items-center">
          {line && (
            <span
              className="skeleton-bar h-2.5 max-w-full"
              style={{
                marginLeft: `${line[0] * 2}ch`,
                width: `${line[1]}ch`,
              }}
            />
          )}
        </div>
      ))}
    </div>
  )
}

function Bar({ width, className }: { width: number; className: string }) {
  return (
    <span
      className={clsx('skeleton-bar block', className)}
      style={{ width: `${width}%` }}
    />
  )
}
