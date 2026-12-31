import { expect, test } from 'vitest'
import {
  mediaEvent,
  videoStill,
} from '@memomori-app/shade/core/lib/media-still'

async function recordClip(): Promise<string> {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 32
  const context = canvas.getContext('2d')!
  const recorder = new MediaRecorder(canvas.captureStream(), {
    mimeType: 'video/webm',
  })
  const chunks: Blob[] = []
  recorder.ondataavailable = ({ data }) => chunks.push(data)
  const stopped = new Promise((resolve) => (recorder.onstop = resolve))
  recorder.start()
  const paint = setInterval(() => {
    context.fillStyle = '#f00'
    context.fillRect(0, 0, 64, 32)
  }, 30)
  await new Promise((resolve) => setTimeout(resolve, 400))
  clearInterval(paint)
  recorder.stop()
  await stopped
  return URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }))
}

test('a still shows the video, no wider than asked', async () => {
  const video = document.createElement('video')
  video.muted = true
  video.preload = 'auto'
  const loaded = mediaEvent(video, 'loadeddata', 5000)
  video.src = await recordClip()
  await loaded

  const still = await videoStill(video, { maxWidth: 32, waitMs: 1000 })

  expect([still!.width, still!.height]).toEqual([32, 16])
  const [red, green] = still!.getContext('2d')!.getImageData(16, 8, 1, 1).data
  expect(red).toBeGreaterThan(200)
  expect(green).toBeLessThan(60)
  URL.revokeObjectURL(video.src)
})

test('a file that cannot play has no still', async () => {
  const video = document.createElement('video')
  video.src = 'data:video/mp4,x'

  expect(await mediaEvent(video, 'loadeddata', 5000)).toBe(false)
  expect(await videoStill(video, { maxWidth: 32, waitMs: 10 })).toBeNull()
})
