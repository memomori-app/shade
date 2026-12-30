import type { ReactNode } from 'react'

export type MenuAction = {
  key: string
  label: ReactNode
  icon?: ReactNode
  onClick: () => void
  trailing?: ReactNode
  danger?: boolean
  current?: boolean
  separatorBefore?: boolean
  pending?: boolean
  disabled?: boolean
}
