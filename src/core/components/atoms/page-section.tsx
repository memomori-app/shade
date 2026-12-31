import type { ReactNode } from 'react'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { OVERLINE_CLASS } from '@memomori-app/shade/core/components/atoms/text'

export function PageSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <Stack as="section" gap={1}>
      <h3 className={`m-0 pb-1 ${OVERLINE_CLASS}`}>{title}</h3>
      {children}
    </Stack>
  )
}
