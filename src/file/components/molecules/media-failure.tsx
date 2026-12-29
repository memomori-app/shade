import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

export type MediaFailureText = { title: string; description?: string }

export function MediaFailure({
  title,
  description,
  onRetry,
  onPlaySoundOnly,
}: MediaFailureText & {
  onRetry?: () => void
  onPlaySoundOnly?: () => void
}) {
  return (
    <Message
      fill
      title={title}
      description={description}
      onRetry={onRetry}
      action={
        onPlaySoundOnly && (
          <Button variant="outline" size="sm" onClick={onPlaySoundOnly}>
            Play sound only
          </Button>
        )
      }
    />
  )
}
