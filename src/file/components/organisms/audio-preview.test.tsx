import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mediaFailures } from '@memomori-app/shade/file/test-fixtures/media-failures'
import { AudioPreview } from '@memomori-app/shade/file/components/organisms/audio-preview'
import { soundOnlyUrl } from '@memomori-app/shade/file/test-fixtures/video'

describe('AudioPreview', () => {
  it('re-signs a link that fails mid-playback and resumes at the same moment', async () => {
    const fresh = soundOnlyUrl()
    const refreshUrl = vi.fn(async () => fresh)
    const { container } = render(
      <AudioPreview
        failures={mediaFailures}
        url={soundOnlyUrl()}
        refreshUrl={refreshUrl}
      />,
    )
    const audio = container.querySelector('audio')!
    await waitFor(() => expect(audio.readyState).toBeGreaterThan(0), {
      interval: 1,
    })

    audio.currentTime = 0.5
    fireEvent.error(audio)

    await waitFor(() => expect(audio.getAttribute('src')).toBe(fresh), {
      interval: 1,
    })
    await waitFor(() => expect(audio.currentTime).toBe(0.5), { interval: 1 })
  })

  it('notices a file that failed before React put the player on the page', () => {
    const error = vi
      .spyOn(HTMLMediaElement.prototype, 'error', 'get')
      .mockReturnValue({ code: 4 } as MediaError)
    render(<AudioPreview failures={mediaFailures} url={soundOnlyUrl()} />)
    error.mockRestore()

    expect(screen.getByText(mediaFailures.unplayable.title)).toBeTruthy()
  })
})
