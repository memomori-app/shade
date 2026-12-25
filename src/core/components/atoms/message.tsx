import type { ReactNode } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Center } from '@memomori-app/shade/core/components/atoms/center'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

type MessageProps = {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  onRetry?: () => void
  retryLabel?: string
  role?: 'alert' | 'status'
  fill?: boolean
}

export function Message({
  icon,
  title,
  description,
  action,
  onRetry,
  retryLabel = 'Try again',
  role = onRetry && 'alert',
  fill = false,
}: MessageProps) {
  const message = (
    <div role={role} className="px-4 py-8 text-center">
      <Stack align="center" gap={2}>
        {icon && <div className="text-muted opacity-80">{icon}</div>}
        <p className="font-semibold text-foreground">{title}</p>
        {description && <p className="text-muted">{description}</p>}
        {(action || onRetry) && (
          <div className="mt-2">
            <Stack align="center" gap={3}>
              {onRetry && (
                <Button variant="outline" size="sm" onClick={onRetry}>
                  {retryLabel}
                </Button>
              )}
              {action}
            </Stack>
          </div>
        )}
      </Stack>
    </div>
  )

  if (!fill) return message

  return (
    <Center fill>
      <div className="p-8">{message}</div>
    </Center>
  )
}
