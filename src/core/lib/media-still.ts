export function mediaEvent(
  media: HTMLMediaElement,
  name: string,
  waitMs: number,
): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), waitMs)
    const end = (happened: boolean) => () => {
      clearTimeout(timer)
      resolve(happened)
    }
    media.addEventListener(name, end(true), { once: true })
    media.addEventListener('error', end(false), { once: true })
  })
}

export async function videoStill(
  video: HTMLVideoElement,
  { maxWidth, waitMs }: { maxWidth: number; waitMs: number },
): Promise<HTMLCanvasElement | null> {
  if (video.videoWidth === 0) return null
  // Many videos fade in from black.
  video.currentTime = Math.min(1, video.duration / 10 || 0)
  await mediaEvent(video, 'seeked', waitMs)
  // A file from another origin prints from a canvas, but its pixels cannot be read back.
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, maxWidth / video.videoWidth)
  canvas.width = Math.round(video.videoWidth * scale)
  canvas.height = Math.round(video.videoHeight * scale)
  canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height)
  return canvas
}
