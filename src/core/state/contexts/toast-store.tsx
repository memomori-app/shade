import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react'

export type ToastAction = {
  label: string
  onClick: () => void
  pending?: boolean
}

export type ToastMessage = string | { message: string; description?: string }

export type Toast = {
  id: number
  message: string
  description?: string
  duration?: number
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

let currentToaster: ToastContextValue['toast'] | null = null

export function notifyToast(
  content: ToastMessage,
  duration?: number,
  action?: ToastAction,
  onClose?: () => void,
) {
  currentToaster?.(content, duration, action, onClose)
}

export type ToastListProps = {
  toasts: readonly Toast[]
  onDismiss: (id: number) => void
}

export function ToastStore({
  List,
  children,
}: {
  List: ComponentType<ToastListProps>
  children: ReactNode
}) {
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
      const { message, description } =
        typeof content === 'string'
          ? { message: content, description: undefined }
          : content
      const id = nextIdRef.current++
      if (onClose) closersRef.current.set(id, onClose)
      const dismissingAction = action && {
        label: action.label,
        onClick: () => {
          dismissToast(id)
          action.onClick()
        },
      }
      setToasts((prev) => [
        ...prev.filter(
          (shown) =>
            action ||
            shown.action ||
            shown.message !== message ||
            shown.description !== description,
        ),
        {
          id,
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

  useEffect(() => {
    currentToaster = toast
    return () => {
      if (currentToaster === toast) currentToaster = null
    }
  }, [toast])

  const contextValue = useMemo(
    () => ({ toast, dismissToast }),
    [toast, dismissToast],
  )

  return (
    <ToastContext value={contextValue}>
      {children}
      <List toasts={toasts} onDismiss={dismissToast} />
    </ToastContext>
  )
}
