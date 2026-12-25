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

type Toast = {
  id: number
  message: string
  duration: number
  action?: ToastAction
}

const DEFAULT_TOAST_DURATION = 3000

export type ToastContextValue = {
  toast: (
    message: string,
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
  message: string,
  duration?: number,
  action?: ToastAction,
  onClose?: () => void,
) {
  currentToaster?.(message, duration, action, onClose)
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
      message: string,
      duration = DEFAULT_TOAST_DURATION,
      action?: ToastAction,
      onClose?: () => void,
    ) => {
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
          (shown) => action || shown.action || shown.message !== message,
        ),
        { id, message, duration, action: dismissingAction },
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
      <ToastList toasts={toasts} onDismiss={dismissToast} />
    </ToastContext>
  )
}
