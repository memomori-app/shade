import '@videojs/react/audio/skin.css'
import { Audio, AudioPlayer, AudioSkin } from '@videojs/react/audio'
import { MediaFailure } from '@memomori-app/shade/file/components/molecules/media-failure'
import { useResigningSource } from '@memomori-app/shade/file/hooks/use-resigning-source'

export type AudioPreviewProps = {
  url: string
  refreshUrl?: () => Promise<string | undefined>
  embedded?: boolean
}

export default function AudioPreview({
  url,
  refreshUrl,
  embedded = false,
}: AudioPreviewProps) {
  const source = useResigningSource(url, refreshUrl)

  if (source.failure) {
    return (
      <MediaFailure
        kind="audio"
        reason={source.failure}
        onRetry={source.retry}
      />
    )
  }

  return (
    <div
      className={
        embedded ? 'my-4' : 'flex items-center justify-center w-full p-8'
      }
    >
      <AudioPlayer>
        <AudioSkin className="w-full max-w-lg">
          <Audio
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
