import type { ReactNode } from 'react'
import { ToastList } from '@memomori-app/shade/core/components/molecules/toast-list'
import { ToastStore } from '@memomori-app/shade/core/state/contexts/toast-store'

export {
  notifyToast,
  useToast,
  type ToastContextValue,
  type ToastMessage,
} from '@memomori-app/shade/core/state/contexts/toast-store'

export function ToastProvider({ children }: { children: ReactNode }) {
  return <ToastStore List={ToastList}>{children}</ToastStore>
}
