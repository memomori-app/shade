export const VIDEO_RATIO = 16 / 9

export function videoFrame(ratio: number) {
  return {
    height: 'auto',
    aspectRatio: ratio,
    width: `min(100%, calc(75dvh * ${ratio}))`,
  }
}

export const PREVIEW_SPACE = 'p-4 sm:p-8'

export const VIDEO_SPACE = `flex w-full grow shrink-0 ${PREVIEW_SPACE}`

export function audioFrame(embedded: boolean) {
  return embedded
    ? 'my-4'
    : `flex w-full grow shrink-0 items-center justify-center ${PREVIEW_SPACE}`
}

export const AUDIO_WIDTH = 'w-full max-w-lg'
