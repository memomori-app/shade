import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

export type FailureAction = { label: string; onClick: () => void }

export type MediaFailureText = {
  title: string
  description?: string
  action?: FailureAction
}

export function MediaFailure({
  title,
  description,
  onRetry,
  action,
}: MediaFailureText & {
  onRetry?: () => void
}) {
  return (
    <Message
      fill
      role="alert"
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
