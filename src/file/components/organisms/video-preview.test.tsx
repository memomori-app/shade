import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mediaFailures } from '@memomori-app/shade/file/test-fixtures/media-failures'
import { VideoPreview } from '@memomori-app/shade/file/components/organisms/video-preview'
import {
  soundOnlyUrl,
  videoClipUrl,
} from '@memomori-app/shade/file/test-fixtures/video'

async function loadedVideo(container: HTMLElement) {
  const video = container.querySelector('video')
  if (!video) throw new Error('no video element')
  await waitFor(() => expect(video.readyState).toBeGreaterThan(0), {
    interval: 1,
  })
  return video
}

describe('VideoPreview', () => {
  it('re-signs a link that fails mid-playback and resumes at the same moment', async () => {
    const first = videoClipUrl()
    const fresh = videoClipUrl()
    const refreshUrl = vi.fn(async () => fresh)
    const { container } = render(
      <VideoPreview
        failures={mediaFailures}
        url={first}
        refreshUrl={refreshUrl}
      />,
    )
    const video = await loadedVideo(container)

    video.currentTime = 1.5
    fireEvent.error(video)

    await waitFor(() => expect(video.getAttribute('src')).toBe(fresh), {
      interval: 1,
    })
    await waitFor(() => expect(video.currentTime).toBe(1.5), { interval: 1 })
    expect(refreshUrl).toHaveBeenCalledTimes(1)
  })

  it('keeps playing its link when the query hands it a newer one', async () => {
    const first = videoClipUrl()
    const { container, rerender } = render(
      <VideoPreview failures={mediaFailures} url={first} />,
    )
    const video = await loadedVideo(container)

    rerender(<VideoPreview failures={mediaFailures} url={videoClipUrl()} />)

    expect(video.getAttribute('src')).toBe(first)
  })

  it('says the browser cannot play a video whose fresh link fails too', async () => {
    const fresh = videoClipUrl()
    const refreshUrl = vi.fn(async () => fresh)
    const { container } = render(
      <VideoPreview
        failures={mediaFailures}
        url={videoClipUrl()}
        refreshUrl={refreshUrl}
      />,
    )
    const video = container.querySelector('video')!

    fireEvent.error(video)
    await waitFor(() => expect(video.getAttribute('src')).toBe(fresh), {
      interval: 1,
    })
    fireEvent.error(video)

    expect(screen.getByText(mediaFailures.unplayable.title)).toBeTruthy()
    expect(refreshUrl).toHaveBeenCalledTimes(1)
  })

  it('offers the sound of a video whose picture the browser cannot decode', async () => {
    const { container } = render(
      <VideoPreview failures={mediaFailures} url={soundOnlyUrl()} />,
    )

    fireEvent.click(
      await screen.findByRole('button', { name: 'Play sound only' }),
    )

    const video = await loadedVideo(container)
    expect(video.paused).toBe(true)
    expect(
      screen.queryByText('This browser can’t show this video’s picture.'),
    ).toBeNull()
  })

  it('shows a frame from inside the video until it plays, without moving its start', async () => {
    const { container } = render(
      <VideoPreview failures={mediaFailures} url={videoClipUrl()} />,
    )
    const video = await loadedVideo(container)

    await waitFor(
      () => expect(container.querySelector('canvas')).toBeTruthy(),
      {
        interval: 1,
      },
    )
    expect(video.currentTime).toBe(0)

    fireEvent.play(video)
    expect(container.querySelector('canvas')).toBeNull()
  })

  it('offers fullscreen but no picture-in-picture', async () => {
    const { container } = render(
      <VideoPreview failures={mediaFailures} url={videoClipUrl()} />,
    )
    await loadedVideo(container)

    await waitFor(
      () =>
        expect(
          container.querySelector('.media-fullscreen-button'),
        ).toBeTruthy(),
      { interval: 1 },
    )
    expect(container.querySelector('.media-pip-button')).toBeNull()
  })

  it('ignores a second error while a re-sign is already in flight', async () => {
    const fresh = videoClipUrl()
    let resolve!: (url: string) => void
    const refreshUrl = vi.fn(
      () =>
        new Promise<string>((r) => {
          resolve = r
        }),
    )
    const { container } = render(
      <VideoPreview
        failures={mediaFailures}
        url={videoClipUrl()}
        refreshUrl={refreshUrl}
      />,
    )
    const video = await loadedVideo(container)

    fireEvent.error(video)
    fireEvent.error(video)
    expect(refreshUrl).toHaveBeenCalledTimes(1)

    resolve(fresh)
    await waitFor(() => expect(video.getAttribute('src')).toBe(fresh), {
      interval: 1,
    })
  })

  it('resumes at the same moment when a retry follows a failed re-sign', async () => {
    const { container } = render(
      <VideoPreview
        failures={mediaFailures}
        url={videoClipUrl()}
        refreshUrl={async () => undefined}
      />,
    )
    const video = await loadedVideo(container)
    video.currentTime = 1.5
    fireEvent.error(video)

    fireEvent.click(await screen.findByRole('button', { name: /retry|again/i }))

    const again = await loadedVideo(container)
    await waitFor(() => expect(again.currentTime).toBe(1.5), { interval: 1 })
  })
})
