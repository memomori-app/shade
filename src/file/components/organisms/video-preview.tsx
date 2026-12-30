import '@videojs/react/video/skin.css'
import { useState } from 'react'
import { createPlayer } from '@videojs/react'
import { Video, VideoSkin, videoFeatures } from '@videojs/react/video'
import {
  MediaFailure,
  type MediaFailureText,
} from '@memomori-app/shade/file/components/molecules/media-failure'
import {
  useResigningSource,
  type SourceFailure,
} from '@memomori-app/shade/file/hooks/use-resigning-source'

const { Player } = createPlayer({
  features: videoFeatures.filter((feature) => feature.name !== 'pip'),
  displayName: 'VideoPlayer',
})

export type VideoPreviewProps = {
  url: string
  failures: Record<SourceFailure, MediaFailureText> & {
    'no-picture': MediaFailureText & { playSoundOnly: string }
  }
  refreshUrl?: () => Promise<string | undefined>
}

export default function VideoPreview({
  url,
  failures,
  refreshUrl,
}: VideoPreviewProps) {
  const source = useResigningSource(url, refreshUrl)
  const [noPicture, setNoPicture] = useState(false)
  const [soundOnly, setSoundOnly] = useState(false)
  const [ratio, setRatio] = useState(16 / 9)

  if (noPicture) {
    const { playSoundOnly, ...text } = failures['no-picture']
    return (
      <MediaFailure
        {...text}
        action={{
          label: playSoundOnly,
          onClick: () => {
            setSoundOnly(true)
            setNoPicture(false)
          },
        }}
      />
    )
  }
  if (source.failure) {
    return <MediaFailure {...failures[source.failure]} onRetry={source.retry} />
  }

  return (
    <Player>
      <VideoSkin
        className="m-auto"
        style={{
          height: 'auto',
          aspectRatio: ratio,
          width: `min(100%, calc(75dvh * ${ratio}))`,
        }}
      >
        <Video
          src={source.src}
          playsInline
          preload="metadata"
          fallback={null}
          onLoadedMetadata={(event) => {
            const video = event.currentTarget
            if (video.videoWidth === 0 && !soundOnly) {
              setNoPicture(true)
              return
            }
            if (video.videoHeight > 0) {
              setRatio(video.videoWidth / video.videoHeight)
            }
            return source.loaded(video)
          }}
          onError={(event) => source.failed(event.currentTarget)}
        />
      </VideoSkin>
    </Player>
  )
}
