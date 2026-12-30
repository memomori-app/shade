import { clsx } from 'clsx'
import type { ReactNode } from 'react'

export const PAGE_TITLE =
  'font-semibold text-foreground max-lg:text-[1.625rem] max-lg:font-bold max-lg:leading-tight max-lg:tracking-tight'

export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className={clsx('m-0 wrap-anywhere lg:hidden', PAGE_TITLE)}>
      {children}
    </h2>
  )
}
