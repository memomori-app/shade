import type { ReactNode } from 'react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

export function InlineNotice({
  children,
  action,
}: {
  children: ReactNode
  action: ReactNode
}) {
  return (
    <Flex align="center" justify="between" gap={2} wrap>
      <p className="m-0 min-w-0 flex-1 text-sm text-muted">{children}</p>
      {action}
    </Flex>
  )
}
