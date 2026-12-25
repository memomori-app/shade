import { useRef, useState } from 'react'
import { clsx } from 'clsx'

const STEP = 10
const LARGE_STEP = 50

export function ResizeHandle({
  label,
  min,
  max,
  onResize,
}: {
  label: string
  min: number
  max: number
  onResize: (width: number | null) => void
}) {
  const handle = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<{ x: number; width: number } | null>(null)
  const [shown, setShown] = useState(min)

  const measure = () =>
    Math.round(handle.current!.parentElement!.getBoundingClientRect().width)

  function resize(width: number) {
    onResize(Math.min(max, Math.max(min, Math.round(width))))
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.shiftKey ? LARGE_STEP : STEP
    if (event.key === 'ArrowRight') resize(measure() + step)
    else if (event.key === 'ArrowLeft') resize(measure() - step)
    else if (event.key === 'Home') resize(min)
    else if (event.key === 'End') resize(max)
    else if (event.key === 'Enter') onResize(null)
    else return
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <div
      ref={handle}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={shown}
      tabIndex={0}
      onFocus={() => setShown(measure())}
      onKeyDown={onKeyDown}
      onKeyUp={() => setShown(measure())}
      onDoubleClick={() => onResize(null)}
      onMouseDown={(event) => event.preventDefault()}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        setDrag({ x: event.clientX, width: measure() })
      }}
      onPointerMove={(event) => {
        if (drag) resize(drag.width + event.clientX - drag.x)
      }}
      onLostPointerCapture={() => setDrag(null)}
      className={clsx(
        'absolute inset-y-0 right-0 z-10 w-2 cursor-col-resize touch-none -outline-offset-2 after:absolute after:inset-y-0 after:right-0 after:w-0.5 after:transition-colors after:duration-150 hover:after:bg-line-hover',
        drag && 'after:bg-line-hover',
      )}
    />
  )
}
