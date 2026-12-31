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
} from '@memomori-app/shade/core/components/molecules/toast-list'

export type ToastMessage =
  | string
  | { message: string; description?: string; key?: string }

type Toast = {
  id: number
  key?: string
  message: string
  description?: string
  duration: number
  action?: ToastAction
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
  const closersRef = useRef(new Map<number, () => void>())

  const dismissToast = useCallback((id: number) => {
    const onClose = closersRef.current.get(id)
    closersRef.current.delete(id)
    setToasts((prev) => prev.filter((item) => item.id !== id))
    onClose?.()
  }, [])

  const toast = useCallback(
    (
      content: ToastMessage,
      duration?: number,
      action?: ToastAction,
      onClose?: () => void,
    ) => {
      const { message, description, key } =
        typeof content === 'string'
          ? { message: content, description: undefined, key: undefined }
          : content
      const id = nextIdRef.current++
      if (onClose) closersRef.current.set(id, onClose)
      const dismissingAction = action && {
        label: action.label,
        onClick: async () => {
          try {
            const result = action.onClick()
            if (!(result instanceof Promise)) return
            setToasts((prev) =>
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
      setToasts((prev) => [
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
          duration: duration ?? readingTime(message + (description ?? '')),
          action: dismissingAction,
        },
      ])
      return id
    },
    [dismissToast],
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
