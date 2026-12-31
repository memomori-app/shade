import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { useEdgeSwipe } from '@memomori-app/shade/core/hooks/use-edge-swipe'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { useOpenedOnce } from '@memomori-app/shade/core/hooks/use-opened-once'
import { useIsCompact } from '@memomori-app/shade/core/hooks/use-is-compact'

const SLIDE_MS = 300
const MEDIA = 'iframe, video, audio, source'

function slideOut(node: HTMLElement) {
  const parent = node.parentElement
  if (!parent || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const scrolled = [node, ...node.querySelectorAll<HTMLElement>('*')].flatMap(
    (element, index) =>
      element.scrollTop > 0 ? [[index, element.scrollTop] as const] : [],
  )
  const inert = document.implementation.createHTMLDocument()
  const ghost = inert.importNode(node, true)
  for (const media of ghost.querySelectorAll(MEDIA)) {
    media.removeAttribute('src')
    media.removeAttribute('srcdoc')
  }
  queueMicrotask(() => {
    if (!parent.isConnected || node.isConnected) return
    ghost.inert = true
    ghost.removeAttribute('data-detail')
    ghost.style.animation = 'none'
    parent.append(ghost)
    const copies = [ghost, ...ghost.querySelectorAll<HTMLElement>('*')]
    for (const [index, top] of scrolled) copies[index].scrollTop = top
    const slide = ghost.animate(
      { transform: ['none', 'translateX(100%)'] },
      { duration: SLIDE_MS, easing: 'ease-out', fill: 'forwards' },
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
  const compact = useLatest(isCompact)
  useEdgeSwipe(ref, isCompact ? onBack : undefined)

  useLayoutEffect(() => {
    const node = ref.current
    return () => {
      if (node && compact.current) slideOut(node)
    }
  }, [compact])

  return (
    <div
      ref={ref}
      data-detail=""
      className={clsx(
        'absolute inset-y-0 right-0 flex min-h-0 min-w-0 flex-col bg-surface',
        beside ? 'left-75' : 'left-0',
        isCompact && 'z-floating',
        animated && isCompact && 'slide-over',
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
  const open = Boolean(detail)
  const covered = open && (listHidden || isCompact)
  const hidden = covered && !isCompact
  const closedOnce = useOpenedOnce(!open)
  const listed = useOpenedOnce(!covered)

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
      <div
        data-list=""
        inert={covered}
        className={clsx(
          'relative z-1 flex min-h-0 min-w-0 flex-none flex-col overflow-hidden bg-surface',
          open && !isCompact ? 'w-75 border-r border-line' : 'w-full',
          hidden && 'invisible',
        )}
      >
        {listed && list}
      </div>
      {open && (
        <DetailPane beside={!covered} animated={closedOnce} onBack={onBack}>
          {detail}
        </DetailPane>
      )}
    </div>
  )
}
