import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { clsx } from 'clsx'
import { X } from 'lucide-react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { useCountdown } from '@memomori-app/shade/core/hooks/use-countdown'
import {
  cycleToastFocus,
  rememberFocusBeforeToast,
  returnFocusFromToast,
} from '@memomori-app/shade/core/lib/toast-focus'

const MAX_SHOWN = 5

const positions = {
  top: {
    list: 'top-4 items-end',
    card: 'sm:max-w-sm',
  },
  bottom: {
    list: 'bottom-6 items-center',
    card: 'transition-all duration-200 ease-out starting:opacity-0 starting:translate-y-4',
  },
}

export type ToastAction = {
  label: string
  onClick: () => void
  pending?: boolean
}

type ToastListProps = {
  toasts: readonly {
    id: number
    message: string
    description?: string
    duration?: number
    action?: ToastAction
  }[]
  position?: keyof typeof positions
  onDismiss: (id: number) => void
}

export function ToastList({
  toasts,
  position = 'top',
  onDismiss,
}: ToastListProps) {
  const { list, card } = positions[position]

  return (
    <div
      className={clsx(
        'fixed inset-x-4 z-toast flex flex-col gap-2 pointer-events-none',
        list,
      )}
      role="status"
      aria-live="polite"
    >
      {toasts.map((t, index) => (
        <ToastCard
          key={t.id}
          hidden={index < toasts.length - MAX_SHOWN}
          duration={t.duration}
          paused={t.action?.pending}
          onExpire={() => onDismiss(t.id)}
          className={card}
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
            <div className="min-w-0 max-w-full grow text-pretty">
              <p className={clsx('m-0', t.description && 'font-medium')}>
                {t.message}
              </p>
              {t.description && (
                <p className="m-0 mt-0.5 text-on-primary/75">{t.description}</p>
              )}
            </div>
            {t.action && (
              <button
                type="button"
                onClick={t.action.onClick}
                aria-disabled={t.action.pending}
                aria-busy={t.action.pending}
                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border border-on-primary/25 font-medium hover:bg-primary-hover cursor-pointer aria-disabled:cursor-default"
              >
                {t.action.pending && <Spinner size={14} />}
                {t.action.label}
              </button>
            )}
          </div>
          {(t.action || t.description) && (
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss"
              className={clsx(
                'shrink-0 -mr-2 p-1.5 rounded text-on-primary/60 hover:bg-primary-hover hover:text-on-primary cursor-pointer',
                t.description && '-mt-0.5',
              )}
            >
              <X size={14} />
            </button>
          )}
        </ToastCard>
      ))}
    </div>
  )
}

function ToastCard({
  duration = Infinity,
  paused = false,
  hidden,
  onExpire,
  className,
  children,
}: {
  duration?: number
  paused?: boolean
  hidden: boolean
  onExpire: () => void
  className: string
  children: ReactNode
}) {
  const card = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const held = hovered || focused
  const shown = held || !hidden
  useCountdown(duration, paused || held, onExpire)

  useEffect(() => {
    const cycle = (event: KeyboardEvent) => cycleToastFocus(event)
    window.addEventListener('keydown', cycle)
    return () => window.removeEventListener('keydown', cycle)
  }, [])

  useLayoutEffect(() => {
    const element = card.current!
    return () => returnFocusFromToast(element)
  }, [])

  return (
    <div
      ref={card}
      data-toast={shown ? '' : undefined}
      hidden={!shown}
      tabIndex={-1}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        rememberFocusBeforeToast(event.relatedTarget)
        setFocused(event.target.matches(':focus-visible'))
      }}
      onBlur={() => setFocused(false)}
      className={clsx(
        'flex items-start gap-2 max-w-full px-4 py-3 wrap-anywhere rounded-lg border border-primary-hover bg-primary text-on-primary text-sm shadow-floating pointer-events-auto',
        className,
      )}
    >
      {children}
    </div>
  )
}
