import '@videojs/react/video/skin.css'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { createPlayer } from '@videojs/react'
import { Video, VideoSkin, videoFeatures } from '@videojs/react/video'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import {
  mediaEvent,
  videoStill,
} from '@memomori-app/shade/core/lib/media-still'
import {
  MediaFailure,
  type MediaFailureText,
} from '@memomori-app/shade/file/components/molecules/media-failure'
import {
  VIDEO_RATIO,
  VIDEO_SPACE,
  videoFrame,
} from '@memomori-app/shade/file/utils/player-frame'
import {
  useResigningSource,
  type SourceFailure,
} from '@memomori-app/shade/file/hooks/use-resigning-source'

const { Player } = createPlayer({
  features: videoFeatures.filter((feature) => feature.name !== 'pip'),
  displayName: 'VideoPlayer',
})

const CORNERS = {
  '--media-border-radius': 'var(--radius-md)',
} as CSSProperties

const STILL = { maxWidth: 1280, waitMs: 10_000 }

export type VideoPreviewProps = {
  url: string
  failures: Record<SourceFailure, MediaFailureText> & {
    'no-picture': MediaFailureText & { playSoundOnly: string }
  }
  refreshUrl?: () => Promise<string | undefined>
  embedded?: boolean
}

export function VideoPreview({
  url,
  failures,
  refreshUrl,
  embedded = false,
}: VideoPreviewProps) {
  const source = useResigningSource(url, refreshUrl)
  const [picture, setPicture] = useState<'auto' | 'missing' | 'sound-only'>(
    'auto',
  )
  const [ratio, setRatio] = useState(VIDEO_RATIO)
  const [still, setStill] = useState<'waiting' | 'shown' | 'done'>('waiting')
  const player = useRef<HTMLVideoElement>(null)

  const opened = (video: HTMLVideoElement) => {
    if (video.videoWidth === 0 && picture === 'auto') {
      setPicture('missing')
      return
    }
    if (video.videoHeight > 0) {
      setRatio(video.videoWidth / video.videoHeight)
      setStill((now) => (now === 'waiting' ? 'shown' : now))
    }
    return source.loaded(video)
  }

  const eventBeforeMount = useLatest((video: HTMLVideoElement) => {
    if (video.error) return source.failed(video)
    if (video.readyState > 0) return opened(video)
  })
  useLayoutEffect(() => {
    if (player.current) void eventBeforeMount.current(player.current)
  }, [eventBeforeMount])

  if (picture === 'missing') {
    const { playSoundOnly, ...text } = failures['no-picture']
    return (
      <MediaFailure
        {...text}
        action={{
          label: playSoundOnly,
          onClick: () => setPicture('sound-only'),
        }}
      />
    )
  }
  if (source.failure) {
    return <MediaFailure {...failures[source.failure]} onRetry={source.retry} />
  }

  const content = (
    <Player>
      <VideoSkin
        className="m-auto"
        style={{ ...videoFrame(ratio), ...CORNERS }}
      >
        <Video
          ref={player}
          src={source.src}
          playsInline
          preload="metadata"
          fallback={null}
          onLoadedMetadata={(event) => opened(event.currentTarget)}
          onPlay={() => setStill('done')}
          onSeeking={() => setStill('done')}
          onError={(event) => source.failed(event.currentTarget)}
        />
        {still === 'shown' && <VideoStill src={source.src} />}
      </VideoSkin>
    </Player>
  )
  return embedded ? content : <div className={VIDEO_SPACE}>{content}</div>
}

function VideoStill({ src }: { src: string }) {
  const frame = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const video = document.createElement('video')
    let released = false
    const release = () => {
      if (released) return
      released = true
      video.removeAttribute('src')
      video.load()
    }
    async function draw() {
      if (!(await mediaEvent(video, 'loadedmetadata', STILL.waitMs))) return
      if (released) return
      const canvas = await videoStill(video, STILL)
      if (released) return
      if (canvas) frame.current?.replaceChildren(canvas)
      release()
    }
    video.muted = true
    video.playsInline = true
    video.preload = 'metadata'
    void draw()
    video.src = src
    return release
  }, [src])

  return (
    <div
      ref={frame}
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] *:size-full *:object-contain"
    />
  )
}
