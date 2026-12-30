export const VIDEO_RATIO = 16 / 9

export function videoFrame(ratio: number) {
  return {
    height: 'auto',
    aspectRatio: ratio,
    width: `min(100%, calc(75dvh * ${ratio}))`,
  }
}

export function audioFrame(embedded: boolean) {
  return embedded ? 'my-4' : 'flex items-center justify-center w-full p-8'
}

export const AUDIO_WIDTH = 'w-full max-w-lg'
