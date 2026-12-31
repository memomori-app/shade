import type { ReactNode } from 'react'

export type MenuAction = {
  key: string
  label: ReactNode
  icon?: ReactNode
  onClick: () => unknown
  doneLabel?: string
  trailing?: ReactNode
  danger?: boolean
  current?: boolean
  separatorBefore?: boolean
  pending?: boolean
  disabled?: boolean
}

export function joinMenuGroups(
  ...groups: readonly (readonly MenuAction[])[]
): MenuAction[] {
  return groups
    .filter((group) => group.length > 0)
    .flatMap(([first, ...rest], index) => [
      index > 0 ? { ...first, separatorBefore: true } : first,
      ...rest,
    ])
}
