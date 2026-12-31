import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  ToastList,
  type ToastAction,
  type ToastItem,
} from '@memomori-app/shade/core/components/molecules/toast-list'

type ToastContent = Pick<ToastItem, 'message' | 'description' | 'danger'> & {
  key?: string
}

export type ToastMessage = string | ToastContent

type Toast = ToastItem & {
  key?: string
  duration: number
  onClose?: () => void
}

const MIN_TOAST_DURATION = 3000
const MAX_TOAST_DURATION = 10_000
const READING_MS_PER_CHARACTER = 70

function readingTime(text: string) {
  return Math.min(
    MAX_TOAST_DURATION,
    Math.max(MIN_TOAST_DURATION, text.length * READING_MS_PER_CHARACTER),
  )
}

export type ToastContextValue = {
  toast: (
    content: ToastMessage,
    duration?: number,
    action?: ToastAction,
    onClose?: () => void,
  ) => number
  dismissToast: (id: number) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('Missing ToastProvider')
  return ctx
}

let currentToaster: ToastContextValue | null = null

export function notifyToast(...args: Parameters<ToastContextValue['toast']>) {
  return currentToaster?.toast(...args)
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextIdRef = useRef(0)
  const toastsRef = useRef<Toast[]>([])

  const update = useCallback((change: (toasts: Toast[]) => Toast[]) => {
    const before = toastsRef.current
    const after = change(before)
    toastsRef.current = after
    setToasts(after)
    for (const { id, onClose } of before)
      if (!after.some((item) => item.id === id)) onClose?.()
  }, [])

  const dismissToast = useCallback(
    (id: number) => update((prev) => prev.filter((item) => item.id !== id)),
    [update],
  )

  const toast = useCallback(
    (
      content: ToastMessage,
      duration?: number,
      action?: ToastAction,
      onClose?: () => void,
    ) => {
      const { message, description, key, danger }: ToastContent =
        typeof content === 'string' ? { message: content } : content
      const id = nextIdRef.current++
      const dismissingAction = action && {
        label: action.label,
        onClick: async () => {
          try {
            const result = action.onClick()
            if (!(result instanceof Promise)) return
            update((prev) =>
              prev.map((item) =>
                item.id === id && item.action
                  ? { ...item, action: { ...item.action, pending: true } }
                  : item,
              ),
            )
            await result
          } finally {
            dismissToast(id)
          }
        },
      }
      update((prev) => [
        ...prev.filter(
          (shown) =>
            !(key && shown.key === key) &&
            (action ||
              shown.action ||
              shown.message !== message ||
              shown.description !== description),
        ),
        {
          id,
          key,
          message,
          description,
          danger,
          duration: duration ?? readingTime(message + (description ?? '')),
          action: dismissingAction,
          onClose,
        },
      ])
      return id
    },
    [dismissToast, update],
  )

  const contextValue = useMemo(
    () => ({ toast, dismissToast }),
    [toast, dismissToast],
  )

  useEffect(() => {
    currentToaster = contextValue
    return () => {
      if (currentToaster === contextValue) currentToaster = null
    }
  }, [contextValue])

  return (
    <ToastContext value={contextValue}>
      {children}
      <ToastList toasts={toasts} onDismiss={dismissToast} />
    </ToastContext>
  )
}
