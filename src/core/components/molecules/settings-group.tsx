import { useId, type ReactNode } from 'react'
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
    <Stack as="section" gap={2} aria-labelledby={id}>
      <div className="flex min-h-8 items-center justify-between gap-2">
        <Text as="h3" variant="overline" id={id}>
          {title}
        </Text>
        {action}
      </div>
      {children}
    </Stack>
  )
}
