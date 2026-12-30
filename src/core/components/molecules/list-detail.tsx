import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { useEdgeSwipe } from '@memomori-app/shade/core/hooks/use-edge-swipe'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'

const SLIDE_MS = 300
const MOVE = 'duration-300 ease-out motion-reduce:transition-none'

function slideOut(node: HTMLElement) {
  const parent = node.parentElement
  if (!parent || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const scrolled = [node, ...node.querySelectorAll<HTMLElement>('*')].flatMap(
    (element, index) =>
      element.scrollTop > 0 ? [[index, element.scrollTop] as const] : [],
  )
  const ghost = node.cloneNode(true) as HTMLElement
  ghost.inert = true
  ghost.dataset.leaving = ''
  ghost.removeAttribute('data-detail')
  queueMicrotask(() => {
    if (!parent.isConnected) return
    parent.append(ghost)
    const copies = [ghost, ...ghost.querySelectorAll<HTMLElement>('*')]
    for (const [index, top] of scrolled) copies[index].scrollTop = top
    const slide = ghost.animate(
      { transform: ['none', 'translateX(100%)'] },
      { duration: SLIDE_MS, easing: 'ease-out' },
    )
    slide.onfinish = slide.oncancel = () => ghost.remove()
  })
}

function DetailPane({
  beside,
  animated,
  onBack,
  children,
}: {
  beside: boolean
  animated: boolean
  onBack?: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const isCompact = useIsCompact()
  const compact = useRef(isCompact)
  compact.current = isCompact
  useEdgeSwipe(ref, isCompact ? onBack : undefined)

  useLayoutEffect(() => {
    const node = ref.current
    return () => {
      if (node && compact.current) slideOut(node)
    }
  }, [])

  return (
    <div
      ref={ref}
      data-detail=""
      className={clsx(
        'absolute inset-y-0 right-0 flex min-h-0 min-w-0 flex-col bg-surface transition-[left]',
        MOVE,
        isCompact ? 'left-0 z-floating' : beside ? 'left-75' : 'left-0',
        animated &&
          'animate-in ease-out motion-reduce:animate-none max-lg:slide-in-from-right lg:fade-in lg:slide-in-from-right-14',
      )}
    >
      {children}
    </div>
  )
}

export function ListDetail({
  list,
  detail,
  listHidden = false,
  onBack,
}: {
  list: ReactNode
  detail?: ReactNode
  listHidden?: boolean
  onBack?: () => void
}) {
  const isCompact = useIsCompact()
  const open = detail !== undefined && detail !== null
  const hidden = open && listHidden && !isCompact
  const covered = open && (hidden || isCompact)
  const [closedOnce, setClosedOnce] = useState(!open)
  if (!open && !closedOnce) setClosedOnce(true)
  const [listed, setListed] = useState(!covered)
  if (!covered && !listed) setListed(true)

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
      <div
        data-list=""
        inert={covered}
        className={clsx(
          'relative z-1 flex min-h-0 min-w-0 flex-none flex-col overflow-hidden bg-surface transition-[width,translate,visibility]',
          MOVE,
          open && !isCompact ? 'w-75 border-r border-line' : 'w-full',
          hidden && 'invisible -translate-x-full',
        )}
      >
        {listed && list}
      </div>
      {open && (
        <DetailPane beside={!hidden} animated={closedOnce} onBack={onBack}>
          {detail}
        </DetailPane>
      )}
    </div>
  )
}
