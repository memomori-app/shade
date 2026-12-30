import type { ReactNode } from 'react'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { Text } from '@memomori-app/shade/native/components/atoms/text'

export function SettingsGroup({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <Stack gap={2}>
      <Flex align="center" justify="between" gap={2}>
        <Text variant="overline" role="heading">
          {title}
        </Text>
        {action}
      </Flex>
      {children}
    </Stack>
  )
}
