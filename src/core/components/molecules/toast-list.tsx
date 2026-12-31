import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { clsx } from 'clsx'
import { CircleAlert, X } from 'lucide-react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { useCountdown } from '@memomori-app/shade/core/hooks/use-countdown'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { useKeyboardViewportHeight } from '@memomori-app/shade/core/hooks/use-keyboard-viewport-height'
import {
  cycleToastFocus,
  rememberFocusBeforeToast,
  returnFocusFromToast,
} from '@memomori-app/shade/core/lib/toast-focus'

const MAX_SHOWN = 5
const MAX_PEEKING = 2
const PEEK = 10
const GAP = 8

export type ToastAction = {
  label: string
  onClick: () => unknown
  pending?: boolean
}

export type ToastItem = {
  id: number
  message: string
  description?: string
  danger?: boolean
  duration?: number
  action?: ToastAction
}

type ToastListProps = {
  toasts: readonly ToastItem[]
  onDismiss: (id: number) => void
}

export function ToastList({ toasts, onDismiss }: ToastListProps) {
  const keyboardTop = useKeyboardViewportHeight()

  return (
    <div
      className="fixed inset-x-4 top-0 z-toast flex h-dvh flex-col items-end justify-end pb-[calc(5.25rem+var(--status-bar,0px)+env(safe-area-inset-bottom))] pointer-events-none lg:justify-start lg:pt-15 lg:pb-0"
      style={keyboardTop ? { height: keyboardTop } : undefined}
      role="status"
      aria-live="polite"
    >
      {toasts.length > 0 && (
        <ToastStack toasts={toasts} onDismiss={onDismiss} />
      )}
    </div>
  )
}

function ToastStack({ toasts, onDismiss }: ToastListProps) {
  const stack = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)
  const [opened, setOpened] = useState(false)
  const [focusedId, setFocusedId] = useState<number>()
  const [heights, setHeights] = useState<Record<number, number>>({})
  if (opened && toasts.length < 2) setOpened(false)
  const held =
    hovered || opened || toasts.some((toast) => toast.id === focusedId)

  useEffect(() => {
    window.addEventListener('keydown', cycleToastFocus)
    return () => window.removeEventListener('keydown', cycleToastFocus)
  }, [])

  useEffect(() => {
    if (!opened) return
    const close = (event: PointerEvent) => {
      if (!stack.current?.contains(event.target as Node)) setOpened(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [opened])

  const newestFirst = toasts.toReversed()
  const shown = newestFirst.filter(
    (toast, index) => index < MAX_SHOWN || toast.id === focusedId,
  )
  const heightOf = (toast?: ToastItem) => (toast && heights[toast.id]) ?? 0
  const frontHeight = heightOf(shown[0])
  const offsetOf = (depth: number) =>
    held
      ? shown
          .slice(0, depth)
          .reduce((sum, toast) => sum + heightOf(toast) + GAP, 0)
      : Math.min(depth, MAX_PEEKING) * PEEK
  const last = shown.length - 1

  return (
    <div
      ref={stack}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onClick={(event) => {
        const pressed = (event.target as Element).closest('button')
        if (!pressed && toasts.length > 1) setOpened(true)
      }}
      className="relative w-full pointer-events-auto [--toast-direction:-1] sm:w-96 lg:[--toast-direction:1]"
      style={{
        height: offsetOf(last) + (held ? heightOf(shown[last]) : frontHeight),
      }}
    >
      {newestFirst.map((toast) => {
        const depth = shown.indexOf(toast)
        const covered = !held && depth > 0
        return (
          <ToastCard
            key={toast.id}
            toast={toast}
            hidden={depth === -1}
            covered={covered}
            held={held}
            style={{
              zIndex: shown.length - depth,
              height: covered ? frontHeight : undefined,
              opacity: covered && depth > MAX_PEEKING ? 0 : undefined,
              transform: `translateY(calc(var(--toast-direction) * ${offsetOf(depth)}px)) scale(${covered ? 1 - depth * 0.05 : 1})`,
            }}
            onDismiss={onDismiss}
            onFocusChange={setFocusedId}
            onMeasure={(height) =>
              setHeights((all) =>
                all[toast.id] === height ? all : { ...all, [toast.id]: height },
              )
            }
          />
        )
      })}
    </div>
  )
}

function ToastCard({
  toast,
  hidden,
  covered,
  held,
  style,
  onDismiss,
  onFocusChange,
  onMeasure,
}: {
  toast: ToastItem
  hidden: boolean
  covered: boolean
  held: boolean
  style: CSSProperties
  onDismiss: (id: number) => void
  onFocusChange: (id: number | undefined) => void
  onMeasure: (height: number) => void
}) {
  const card = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const measured = useLatest(onMeasure)
  const {
    id,
    message,
    description,
    danger,
    duration = Infinity,
    action,
  } = toast
  useCountdown(duration, action?.pending || held, () => onDismiss(id))

  useLayoutEffect(() => {
    const element = card.current!
    const measure = () => {
      if (content.current?.offsetHeight)
        measured.current(content.current.offsetHeight + 2)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(content.current!)
    return () => {
      observer.disconnect()
      returnFocusFromToast(element)
    }
  }, [measured])

  return (
    <div
      ref={card}
      data-toast={hidden ? undefined : ''}
      hidden={hidden}
      tabIndex={-1}
      onFocus={(event) => {
        rememberFocusBeforeToast(event.relatedTarget)
        if (event.target.matches(':focus-visible')) onFocusChange(id)
      }}
      onBlur={() => onFocusChange(undefined)}
      style={style}
      className="absolute inset-x-0 bottom-0 origin-top overflow-hidden rounded-lg border border-primary-hover bg-primary text-on-primary text-sm shadow-floating transition-[opacity,translate,transform] duration-200 ease-out starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none lg:top-0 lg:bottom-auto lg:origin-bottom lg:starting:-translate-y-4"
    >
      <div
        ref={content}
        className={clsx(
          'flex items-start gap-2 px-4 py-3 wrap-anywhere transition-opacity duration-200 motion-reduce:transition-none',
          covered && 'pointer-events-none opacity-0',
        )}
      >
        {danger && (
          <CircleAlert
            size={16}
            className="mt-0.5 shrink-0 text-danger-on-primary"
          />
        )}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-2">
          <div className="min-w-0 max-w-full grow text-pretty">
            <p className={clsx('m-0', description && 'font-medium')}>
              {message}
            </p>
            {description && (
              <p className="m-0 mt-0.5 text-on-primary/75">{description}</p>
            )}
          </div>
          {action && (
            <button
              type="button"
              onClick={action.pending ? undefined : action.onClick}
              aria-disabled={action.pending}
              aria-busy={action.pending}
              className="-ml-2.5 shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-medium underline underline-offset-4 hover:bg-primary-hover cursor-pointer aria-disabled:cursor-default"
            >
              {action.pending && <Spinner size={14} />}
              {action.label}
            </button>
          )}
        </div>
        {(action || description) && (
          <button
            type="button"
            onClick={() => onDismiss(id)}
            aria-label="Dismiss"
            className={clsx(
              'shrink-0 -mr-2 p-1.5 rounded text-on-primary/60 hover:bg-primary-hover hover:text-on-primary cursor-pointer',
              description && '-mt-0.5',
            )}
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  )
}
