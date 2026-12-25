import { useEffect, useRef, useState, type PointerEvent } from 'react'

type Options = { enabled?: boolean; delayMs?: number; movePx?: number }

export function useLongPress(
  onLongPress: () => void,
  { enabled = true, delayMs = 500, movePx = 10 }: Options = {},
) {
  const [triggered, setTriggered] = useState(false)
  const timer = useRef<number | null>(null)
  const start = useRef<{ x: number; y: number } | null>(null)

  const cancel = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
    start.current = null
  }

  useEffect(() => cancel, [])

  return {
    triggered,
    handlers: {
      onPointerDown: (e: PointerEvent) => {
        cancel()
        setTriggered(false)
        if (!enabled || e.pointerType !== 'touch') return
        start.current = { x: e.clientX, y: e.clientY }
        timer.current = window.setTimeout(() => {
          setTriggered(true)
          onLongPress()
          timer.current = null
        }, delayMs)
      },
      onPointerMove: (e: PointerEvent) => {
        if (!start.current) return
        const dx = e.clientX - start.current.x
        const dy = e.clientY - start.current.y
        if (dx * dx + dy * dy > movePx * movePx) cancel()
      },
      onPointerUp: cancel,
      onPointerCancel: () => {
        cancel()
        setTriggered(false)
      },
      onClickCapture: () => setTriggered(false),
    },
  }
}
