import { useId, type ReactNode } from 'react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export function SettingsGroup({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  const id = useId()
  return (
    <Stack as="section" gap={4} aria-labelledby={id}>
      <Flex align="center" justify="between" gap={2}>
        <Text as="h3" variant="overline" id={id}>
          {title}
        </Text>
        {action}
      </Flex>
      {children}
    </Stack>
  )
}
