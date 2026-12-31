import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type TouchEvent,
} from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { clsx } from 'clsx'
import { Dialog } from '@base-ui/react/dialog'
import { CloseOnBack } from '@memomori-app/shade/core/components/atoms/close-on-back'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import { useFitZoom } from '@memomori-app/shade/core/hooks/use-fit-zoom'
import { useFullScreen } from '@memomori-app/shade/core/hooks/use-full-screen'
import { useIdle } from '@memomori-app/shade/core/hooks/use-idle'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { isEditingTarget } from '@memomori-app/shade/core/utils/is-editing-target'

const IDLE_MS = 3000
const SWIPE_PX = 50

const OWN_KEYS = 'video, audio, iframe, [role="slider"]'
const PRESSED_BY_SPACE = 'button, summary, [role="button"]'
const SIDEWAYS_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
const OWN_SWIPES = `${OWN_KEYS}, canvas, input, textarea`

export function Slideshow({
  label,
  slides,
  index,
  onIndexChange,
  onClose,
}: {
  label: string
  slides: readonly ReactNode[]
  index: number
  onIndexChange: (index: number) => void
  onClose: () => void
}) {
  const popup = useRef<HTMLDivElement>(null)
  const idle = useIdle(IDLE_MS)
  const wakes = useRef(false)
  const last = slides.length - 1
  const [shown, setShown] = useState({ index, back: false })
  if (shown.index !== index) setShown({ index, back: index < shown.index })
  const readied = shown.back ? -1 : index + 1

  useFullScreen(onClose)

  function go(to: number) {
    const next = Math.min(Math.max(to, 0), last)
    if (next !== index) onIndexChange(next)
  }

  const onKey = useLatest((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (isEditingTarget(event)) return
    const target = event.target instanceof Element ? event.target : null
    if (target?.closest(OWN_KEYS)) return
    if (target && target !== document.body && !popup.current?.contains(target))
      return
    if (event.key === ' ' && target?.closest(PRESSED_BY_SPACE)) return
    if (
      SIDEWAYS_KEYS.includes(event.key) &&
      movesSideways(target, popup.current)
    )
      return

    const to = slideAfterKey(event, index, last)
    if (to === undefined) return
    event.preventDefault()
    const down =
      event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (down !== 0 && scrollSlide(popup.current, down)) return
    go(to)
  })

  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey.current(event)
    document.addEventListener('keydown', listen, true)
    return () => document.removeEventListener('keydown', listen, true)
  }, [onKey])

  const swipe = useSwipe((step) => go(index + step))

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Popup
          ref={popup}
          data-slot="slideshow"
          aria-label={label}
          initialFocus={popup}
          className={clsx(
            'fixed inset-0 z-overlay bg-surface text-foreground outline-none',
            idle && 'cursor-none',
          )}
          {...swipe}
        >
          <CloseOnBack />
          {slides.map(
            (slide, i) =>
              (i === index || i === readied) && (
                <Slide
                  key={i}
                  label={`${i + 1} of ${slides.length}`}
                  shown={i === index}
                >
                  {slide}
                </Slide>
              ),
          )}
          <div
            onMouseDown={(event) => event.preventDefault()}
            onPointerDownCapture={() => {
              wakes.current = idle
            }}
            onClickCapture={(event) => {
              if (wakes.current) event.stopPropagation()
              wakes.current = false
            }}
            className={clsx(
              'transition-opacity duration-200 motion-reduce:transition-none has-[:focus-visible]:opacity-100',
              idle && 'opacity-0',
            )}
          >
            <div className="absolute top-[max(env(safe-area-inset-top),0.75rem)] right-[max(env(safe-area-inset-right),0.75rem)]">
              <IconButton label="Close" onClick={onClose}>
                <X />
              </IconButton>
            </div>
            <div
              className={clsx(
                surfaceClass(),
                'absolute right-[max(env(safe-area-inset-right),0.75rem)] bottom-[max(env(safe-area-inset-bottom),0.75rem)] flex items-center gap-1 p-1',
              )}
            >
              <IconButton
                size="sm"
                label="Previous slide"
                disabled={index <= 0}
                onClick={() => go(index - 1)}
              >
                <ChevronLeft />
              </IconButton>
              <span
                aria-live="polite"
                className="min-w-12 text-center text-xs text-muted tabular-nums"
              >
                {index + 1} / {slides.length}
              </span>
              <IconButton
                size="sm"
                label="Next slide"
                disabled={index >= last}
                onClick={() => go(index + 1)}
              >
                <ChevronRight />
              </IconButton>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Slide({
  label,
  shown,
  children,
}: {
  label: string
  shown: boolean
  children: ReactNode
}) {
  const frame = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  useFitZoom(frame, content)

  return (
    <div
      ref={frame}
      role="group"
      aria-roledescription="slide"
      aria-label={label}
      inert={!shown}
      data-shown={shown ? '' : undefined}
      className={clsx(
        'absolute inset-0 flex overflow-x-hidden overflow-y-auto px-[max(6vw,1.25rem)] py-16',
        !shown && 'invisible',
      )}
    >
      <div ref={content} className="m-auto w-full min-w-0">
        {children}
      </div>
    </div>
  )
}

function slideAfterKey(
  { key, shiftKey }: KeyboardEvent,
  index: number,
  last: number,
): number | undefined {
  switch (key) {
    case ' ':
      return shiftKey ? index - 1 : index + 1
    case 'ArrowRight':
    case 'ArrowDown':
    case 'PageDown':
      return index + 1
    case 'ArrowLeft':
    case 'ArrowUp':
    case 'PageUp':
      return index - 1
    case 'Home':
      return 0
    case 'End':
      return last
  }
  return undefined
}

function scrollSlide(popup: HTMLElement | null, down: 1 | -1): boolean {
  const slide = popup?.querySelector('[data-shown]')
  if (!slide) return false
  const rest =
    down === 1
      ? slide.scrollHeight - slide.clientHeight - slide.scrollTop
      : slide.scrollTop
  if (rest <= 1) return false
  slide.scrollBy({ top: down * slide.clientHeight * 0.4 })
  return true
}

function movesSideways(
  target: Element | null,
  popup: HTMLElement | null,
): boolean {
  if (!target || !popup?.contains(target)) return false
  return (
    target.closest('[role="tablist"]') !== null ||
    scrollsSideways(target, popup)
  )
}

function scrollsSideways(target: Element, root: Element): boolean {
  for (
    let el: Element | null = target;
    el && el !== root;
    el = el.parentElement
  )
    if (
      el.scrollWidth > el.clientWidth + 1 &&
      /auto|scroll/.test(getComputedStyle(el).overflowX)
    )
      return true
  return false
}

function useSwipe(onSwipe: (step: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart: (event: TouchEvent<HTMLElement>) => {
      const target = event.target as Element
      const touch = event.touches[0]
      start.current =
        event.touches.length > 1 ||
        target.closest(OWN_SWIPES) ||
        scrollsSideways(target, event.currentTarget)
          ? null
          : { x: touch.clientX, y: touch.clientY }
    },
    onTouchEnd: (event: TouchEvent<HTMLElement>) => {
      const from = start.current
      start.current = null
      if (!from) return
      const touch = event.changedTouches[0]
      const across = touch.clientX - from.x
      if (Math.abs(across) < SWIPE_PX) return
      if (Math.abs(across) < 2 * Math.abs(touch.clientY - from.y)) return
      onSwipe(across < 0 ? 1 : -1)
    },
    onTouchCancel: () => {
      start.current = null
    },
  }
}
