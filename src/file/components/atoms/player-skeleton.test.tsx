import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import {
  AudioSkeleton,
  VideoSkeleton,
} from '@memomori-app/shade/file/components/atoms/player-skeleton'
import { AudioPreview } from '@memomori-app/shade/file/components/organisms/audio-preview'
import { VideoPreview } from '@memomori-app/shade/file/components/organisms/video-preview'
import { mediaFailures } from '@memomori-app/shade/file/test-fixtures/media-failures'
import {
  soundOnlyUrl,
  videoClipUrl,
} from '@memomori-app/shade/file/test-fixtures/video'
import '../../../../.storybook/styles.css'

function drawnSize(element: ReactElement, width: number, selector: string) {
  const { container } = render(
    <div className="flow-root" style={{ width }}>
      {element}
    </div>,
  )
  const drawn = container.querySelector(selector)!.getBoundingClientRect()
  const frame = container.firstElementChild!.getBoundingClientRect()
  return {
    width: Math.round(drawn.width),
    height: Math.round(drawn.height),
    frame: Math.round(frame.height),
  }
}

test.each([
  {
    name: 'video',
    skeleton: <VideoSkeleton />,
    player: <VideoPreview url={videoClipUrl()} failures={mediaFailures} />,
  },
  {
    name: 'audio',
    skeleton: <AudioSkeleton />,
    player: <AudioPreview url={soundOnlyUrl()} failures={mediaFailures} />,
  },
  {
    name: 'embedded audio',
    skeleton: <AudioSkeleton embedded />,
    player: (
      <AudioPreview url={soundOnlyUrl()} failures={mediaFailures} embedded />
    ),
  },
])(
  'the $name skeleton takes the room its player takes, so the page holds still when the player lands',
  ({ skeleton, player }) => {
    for (const width of [360, 511, 512, 575, 576, 800]) {
      expect(drawnSize(skeleton, width, '.skeleton-bar')).toEqual(
        drawnSize(player, width, '.media-skin'),
      )
    }
  },
)
