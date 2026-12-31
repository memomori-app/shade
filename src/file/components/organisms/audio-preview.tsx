import '@videojs/react/audio/skin.css'
import { Audio, AudioPlayer, AudioSkin } from '@videojs/react/audio'
import {
  MediaFailure,
  type MediaFailureText,
} from '@memomori-app/shade/file/components/molecules/media-failure'
import {
  AUDIO_WIDTH,
  audioFrame,
} from '@memomori-app/shade/file/utils/player-frame'
import { useMediaBeforeMount } from '@memomori-app/shade/file/hooks/use-media-before-mount'
import {
  useResigningSource,
  type SourceFailure,
} from '@memomori-app/shade/file/hooks/use-resigning-source'

export type AudioPreviewProps = {
  url: string
  failures: Record<SourceFailure, MediaFailureText>
  refreshUrl?: () => Promise<string | undefined>
  embedded?: boolean
}

export function AudioPreview({
  url,
  failures,
  refreshUrl,
  embedded = false,
}: AudioPreviewProps) {
  const source = useResigningSource(url, refreshUrl)
  const player = useMediaBeforeMount<HTMLAudioElement>({
    opened: source.loaded,
    failed: source.failed,
  })

  if (source.failure) {
    return <MediaFailure {...failures[source.failure]} onRetry={source.retry} />
  }

  return (
    <div className={audioFrame(embedded)}>
      <AudioPlayer>
        <AudioSkin className={AUDIO_WIDTH}>
          <Audio
            ref={player}
            src={source.src}
            preload="metadata"
            onLoadedMetadata={(event) => source.loaded(event.currentTarget)}
            onError={(event) => source.failed(event.currentTarget)}
          />
        </AudioSkin>
      </AudioPlayer>
    </div>
  )
}
