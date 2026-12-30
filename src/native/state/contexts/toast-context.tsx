import type { ReactNode } from 'react'
import { ToastStore } from '@memomori-app/shade/core/state/contexts/toast-store'
import { ToastList } from '@memomori-app/shade/native/components/molecules/toast-list'

export function ToastProvider({ children }: { children: ReactNode }) {
  return <ToastStore List={ToastList}>{children}</ToastStore>
}
