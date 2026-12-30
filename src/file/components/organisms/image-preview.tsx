import { useCallback, useState } from 'react'
import { clsx } from 'clsx'

export function ImagePreview({
  url,
  fileName,
}: {
  url?: string
  fileName: string
}) {
  const [actualSize, setActualSize] = useState(false)
  const [shrunk, setShrunk] = useState(false)

  const observeFit = useCallback((image: HTMLImageElement | null) => {
    if (!image) return
    const measure = () =>
      setShrunk(
        image.naturalWidth > image.clientWidth ||
          image.naturalHeight > image.clientHeight,
      )
    const observer = new ResizeObserver(measure)
    observer.observe(image)
    return () => observer.disconnect()
  }, [])

  const zoomable = actualSize || shrunk
  const toggleSize = () => {
    if (zoomable) setActualSize(!actualSize)
  }

  return (
    <div
      className={clsx(
        'relative flex flex-1 flex-col',
        !actualSize && 'min-h-0',
      )}
    >
      <div
        className={clsx('flex p-8', actualSize ? 'flex-1' : 'absolute inset-0')}
      >
        <img
          ref={observeFit}
          src={url}
          alt={fileName}
          role={zoomable ? 'button' : undefined}
          tabIndex={zoomable ? 0 : undefined}
          aria-pressed={zoomable ? actualSize : undefined}
          onClick={toggleSize}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return
            e.preventDefault()
            toggleSize()
          }}
          className={clsx(
            'm-auto',
            actualSize
              ? 'max-w-none shrink-0 cursor-zoom-out'
              : 'max-w-full max-h-full object-contain',
            !actualSize && shrunk && 'cursor-zoom-in',
          )}
        />
      </div>
    </div>
  )
}
