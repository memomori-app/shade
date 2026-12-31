import { useLayoutEffect, type RefObject } from 'react'

const WIDTH = 720
const HEIGHT = 450
const TRIES = 6

export function useFitZoom(
  frameRef: RefObject<HTMLElement | null>,
  contentRef: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const frame = frameRef.current
    const content = contentRef.current
    if (!frame || !content) return
    let request = 0

    function fit() {
      if (!frame || !content) return
      const { clientWidth, clientHeight } = frame
      const { paddingTop, paddingBottom } = getComputedStyle(frame)
      const room =
        clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom)

      const fits = (zoom: number) => {
        content.style.zoom = String(zoom)
        content.style.setProperty('--slide-height', `${room / zoom}px`)
        return frame.scrollHeight <= frame.clientHeight
      }

      let large = Math.max(
        1,
        Math.min(clientWidth / WIDTH, clientHeight / HEIGHT),
      )
      let small = Math.max(1, large / 2)
      if (fits(large) || small === large) return
      for (let i = 0; i < TRIES; i++) {
        const middle = (small + large) / 2
        if (fits(middle)) small = middle
        else large = middle
      }
      fits(small)
    }

    fit()
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(request)
      request = requestAnimationFrame(fit)
    })
    observer.observe(frame)
    observer.observe(content)
    return () => {
      cancelAnimationFrame(request)
      observer.disconnect()
    }
  }, [frameRef, contentRef])
}
