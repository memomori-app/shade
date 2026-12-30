import type { ReactNode } from 'react'
import { View } from 'react-native'
import type { Icon as IconType } from '@memomori-app/shade/native/lib/icon'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { Center } from '@memomori-app/shade/native/components/atoms/center'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function Message({
  Icon,
  title,
  description,
  action,
  onRetry,
  retryLabel = 'Try again',
  fill = false,
}: {
  Icon?: IconType
  title: string
  description?: string
  action?: ReactNode
  onRetry?: () => void
  retryLabel?: string
  fill?: boolean
}) {
  const { colors } = useTheme()
  const message = (
    <View
      role={onRetry && 'alert'}
      style={{ paddingHorizontal: 16, paddingVertical: 32 }}
    >
      <Stack align="center" gap={4}>
        {Icon && <Icon size={48} color={colors.muted} />}
        <Stack align="center" gap={2}>
          <Text variant="heading" align="center">
            {title}
          </Text>
          {description && (
            <Text variant="description" align="center">
              {description}
            </Text>
          )}
        </Stack>
        {onRetry && (
          <Button variant="outline" size="sm" onPress={onRetry}>
            {retryLabel}
          </Button>
        )}
        {action}
      </Stack>
    </View>
  )

  return fill ? <Center fill>{message}</Center> : message
}
