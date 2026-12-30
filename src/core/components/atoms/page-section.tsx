import type { ReactNode } from 'react'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export function PageSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <Stack as="section" gap={1}>
      <h3 className="m-0 pb-1 text-sm font-semibold text-muted">{title}</h3>
      {children}
    </Stack>
  )
}
