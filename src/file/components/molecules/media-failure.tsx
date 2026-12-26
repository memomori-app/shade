import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

export type MediaFailureReason = 'unplayable' | 'unavailable' | 'no-picture'

export function MediaFailure({
  kind,
  reason,
  onRetry,
  onPlaySoundOnly,
}: {
  kind: 'video' | 'audio'
  reason: MediaFailureReason
  onRetry: () => void
  onPlaySoundOnly?: () => void
}) {
  switch (reason) {
    case 'unplayable':
      return (
        <Message
          fill
          title={`This browser can’t play this ${kind}.`}
          description="Download it to play in a desktop player such as VLC."
        />
      )
    case 'no-picture':
      return (
        <Message
          fill
          title="This browser can’t show this video’s picture."
          description="Its codec, often HEVC, needs a desktop player such as VLC."
          action={
            onPlaySoundOnly && (
              <Button variant="outline" size="sm" onClick={onPlaySoundOnly}>
                Play sound only
              </Button>
            )
          }
        />
      )
    case 'unavailable':
      return (
        <Message
          fill
          title={`The ${kind} stopped loading.`}
          onRetry={onRetry}
        />
      )
  }
}
