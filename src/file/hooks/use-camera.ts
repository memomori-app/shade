import { useEffect, useRef, useState, type RefObject } from 'react'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import type { Box } from '@memomori-app/shade/file/lib/canvas/canvas'
import {
  fitCamera,
  grow,
  holds,
  seenThrough,
  zoomCamera,
  type Camera,
} from '@memomori-app/shade/file/lib/canvas/camera'

const DRAG_PX = 4
const SETTLE_MS = 120
const SPARE = 0.5
const WHEEL_LINE = 16
const WHEEL_STEP = 25
const WHEEL_SPEED = 0.01

export type Shown = { area: Box; scale: number; still: boolean }

export type CameraActions = {
  fit: () => void
  zoom: (by: number) => void
  pan: (x: number, y: number) => void
  reveal: (box: Box) => void
}

type Options = {
  frame: RefObject<HTMLElement | null>
  board: RefObject<HTMLElement | null>
  labels: RefObject<HTMLElement | null>
  bounds: Box
  inPage: boolean
  ownsPointer: (target: Element) => boolean
}

export function useCamera({
  frame: frameRef,
  board,
  labels,
  bounds,
  inPage,
  ownsPointer,
}: Options): { shown: Shown | null; camera: RefObject<CameraActions | null> } {
  const [shown, setShown] = useState<Shown | null>(null)
  const latest = useLatest({ bounds, ownsPointer })
  const controls = useRef<CameraActions | null>(null)

  useEffect(() => {
    const frame = frameRef.current!
    const layers = [board.current!, labels.current!]
    let view = { width: 0, height: 0 }
    let camera: Camera = { x: 0, y: 0, scale: 1 }
    let drawn: Shown | null = null
    let moved = false
    let request = 0
    let settling: ReturnType<typeof setTimeout> | undefined

    const place = () => {
      const { x, y, scale } = camera
      for (const { style } of layers)
        style.transform = `translate(${x}px, ${y}px) scale(${scale})`
      layers[1]!.style.setProperty('--canvas-scale', String(scale))
    }
    const show = (still: boolean) => {
      const area = grow(seenThrough(camera, view), SPARE)
      drawn = { area, scale: camera.scale, still }
      setShown(drawn)
    }
    const settle = () => {
      for (const { style } of layers) style.willChange = ''
      show(true)
    }
    const draw = () => {
      request = 0
      place()
      const seen = seenThrough(camera, view)
      if (!drawn || !holds(drawn.area, seen)) show(false)
      clearTimeout(settling)
      settling = setTimeout(settle, SETTLE_MS)
    }
    const move = (next: Camera) => {
      camera = next
      if (request) return
      for (const { style } of layers) style.willChange = 'transform'
      request = requestAnimationFrame(draw)
    }
    const fitted = () => fitCamera(latest.current.bounds, view)
    const zoomAt = (by: number, at: { x: number; y: number }) => {
      moved = true
      move(zoomCamera(camera, by, at, fitted().scale))
    }
    const pan = (x: number, y: number) => {
      moved = true
      move({ ...camera, x: camera.x + x, y: camera.y + y })
    }

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = frame
      if (!width || !height) return
      view = { width, height }
      if (!moved) camera = fitted()
      place()
      show(true)
    }

    controls.current = {
      fit: () => {
        moved = false
        move(fitted())
      },
      zoom: (by) => zoomAt(by, { x: view.width / 2, y: view.height / 2 }),
      pan,
      reveal: (box) => {
        const seen = seenThrough(camera, view)
        if (holds(seen, box)) return
        moved = true
        const { scale } = camera
        move({
          scale,
          x: view.width / 2 - (box.x + box.width / 2) * scale,
          y: view.height / 2 - (box.y + box.height / 2) * scale,
        })
      },
    }

    const pointers = new Map<number, { x: number; y: number }>()
    let dragging = false
    let pressed = { x: 0, y: 0 }

    const local = ({ clientX, clientY }: MouseEvent) => {
      const { left, top } = frame.getBoundingClientRect()
      return { x: clientX - left, y: clientY - top }
    }
    const grip = () => {
      const [a, b] = [...pointers.values()]
      return b
        ? {
            x: (a!.x + b.x) / 2,
            y: (a!.y + b.y) / 2,
            gap: Math.hypot(a!.x - b.x, a!.y - b.y),
          }
        : { ...a!, gap: 0 }
    }
    const press = (event: PointerEvent) => {
      if (event.button > 1 || pointers.size === 2) return
      if (latest.current.ownsPointer(event.target as Element)) return
      if (event.button === 1) event.preventDefault()
      pointers.set(event.pointerId, local(event))
      if (pointers.size === 1) {
        dragging = false
        pressed = local(event)
      }
    }
    const drag = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return
      if (event.buttons === 0) return release(event)
      const before = grip()
      const at = local(event)
      if (
        !dragging &&
        pointers.size === 1 &&
        Math.hypot(at.x - pressed.x, at.y - pressed.y) < DRAG_PX
      )
        return
      if (!dragging) {
        dragging = true
        for (const id of pointers.keys()) frame.setPointerCapture(id)
        frame.dataset.dragging = ''
      }
      pointers.set(event.pointerId, at)
      const after = grip()
      pan(after.x - before.x, after.y - before.y)
      if (before.gap && after.gap) zoomAt(after.gap / before.gap, after)
    }
    const release = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      if (pointers.size > 0) return
      delete frame.dataset.dragging
      setTimeout(() => (dragging = false))
    }
    const swallowClick = (event: MouseEvent) => {
      if (!dragging) return
      dragging = false
      event.preventDefault()
      event.stopPropagation()
    }
    const holdStill = (event: DragEvent) => {
      if (!latest.current.ownsPointer(event.target as Element))
        event.preventDefault()
    }
    const wheel = (event: WheelEvent) => {
      const zooms = event.ctrlKey || event.metaKey
      if (!zooms) {
        if (inPage || latest.current.ownsPointer(event.target as Element))
          return
      }
      event.preventDefault()
      const unit = event.deltaMode === 1 ? WHEEL_LINE : 1
      if (!zooms) return pan(-event.deltaX * unit, -event.deltaY * unit)
      const step = Math.min(
        WHEEL_STEP,
        Math.max(-WHEEL_STEP, event.deltaY * unit),
      )
      zoomAt(Math.exp(-step * WHEEL_SPEED), local(event))
    }

    const abort = new AbortController()
    const { signal } = abort
    frame.addEventListener('pointerdown', press, { signal })
    frame.addEventListener('pointermove', drag, { signal })
    frame.addEventListener('pointerup', release, { signal })
    frame.addEventListener('pointercancel', release, { signal })
    frame.addEventListener('click', swallowClick, { signal, capture: true })
    frame.addEventListener('dragstart', holdStill, { signal })
    frame.addEventListener('wheel', wheel, {
      signal,
      capture: true,
      passive: false,
    })
    const observer = new ResizeObserver(resize)
    observer.observe(frame)
    resize()

    return () => {
      abort.abort()
      observer.disconnect()
      cancelAnimationFrame(request)
      clearTimeout(settling)
      controls.current = null
    }
  }, [frameRef, board, labels, inPage, latest])

  return { shown, camera: controls }
}
