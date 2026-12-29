import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

export type MediaFailureText = { title: string; description?: string }

export function MediaFailure({
  title,
  description,
  onRetry,
  action,
}: MediaFailureText & {
  onRetry?: () => void
  action?: { label: string; onClick: () => void }
}) {
  return (
    <Message
      fill
      title={title}
      description={description}
      onRetry={onRetry}
      action={
        action && (
          <Button variant="outline" size="sm" onClick={action.onClick}>
            {action.label}
          </Button>
        )
      }
    />
  )
}
