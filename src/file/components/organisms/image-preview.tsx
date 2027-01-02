import { useCallback, useState, type ReactNode } from 'react'
import { clsx } from 'clsx'
import {
  MediaFailure,
  type FailureAction,
} from '@memomori-app/shade/file/components/molecules/media-failure'
import { PREVIEW_SPACE } from '@memomori-app/shade/file/utils/player-frame'
import {
  fittedSize,
  ImageSkeleton,
  type ImageSize,
} from '@memomori-app/shade/file/components/atoms/image-skeleton'

type ImagePreviewProps = {
  url?: string
  fileName: string
  size?: ImageSize
  label?: ReactNode
  failureAction?: FailureAction
}

export function ImagePreview(props: ImagePreviewProps) {
  return <Picture key={props.url} {...props} />
}

function Picture({
  url,
  fileName,
  size,
  label,
  failureAction,
}: ImagePreviewProps) {
  const [actualSize, setActualSize] = useState(false)
  const [shrunk, setShrunk] = useState(false)
  const [measured, setMeasured] = useState<ImageSize>()
  const [status, setStatus] = useState<'loading' | 'shown' | 'failed'>(
    url ? 'loading' : 'shown',
  )

  const observeFit = useCallback((image: HTMLImageElement | null) => {
    if (!image) return
    const measure = () => {
      const { naturalWidth: width, naturalHeight: height } = image
      setShrunk(width > image.clientWidth || height > image.clientHeight)
      if (width > 0 && height > 0) setMeasured({ width, height })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(image)
    return () => observer.disconnect()
  }, [])

  const zoomable = actualSize || shrunk
  const toggleSize = () => {
    if (zoomable) setActualSize(!actualSize)
  }

  if (status === 'failed') {
    return (
      <MediaFailure
        title="This image can’t be shown."
        description="The file may be damaged. Download it to check."
        action={failureAction}
      />
    )
  }

  return (
    <div
      className={clsx(
        'relative flex flex-1 flex-col',
        !actualSize && 'min-h-0',
      )}
    >
      {status === 'loading' && !actualSize && (
        <div className="absolute inset-0 flex">
          <ImageSkeleton size={measured ?? size} />
        </div>
      )}
      <div
        className={clsx(
          'flex',
          PREVIEW_SPACE,
          actualSize ? 'flex-1' : 'absolute inset-0',
        )}
      >
        <img
          ref={observeFit}
          src={url}
          alt={fileName}
          role={zoomable ? 'button' : undefined}
          tabIndex={zoomable ? 0 : undefined}
          aria-pressed={zoomable ? actualSize : undefined}
          onLoad={() => setStatus('shown')}
          onError={() => setStatus('failed')}
          onClick={toggleSize}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return
            e.preventDefault()
            toggleSize()
          }}
          className={clsx(
            'm-auto rounded-[min(var(--radius-md),2%)]',
            actualSize
              ? 'max-w-none shrink-0 cursor-zoom-out'
              : 'max-w-full max-h-full object-contain',
            !actualSize && shrunk && 'cursor-zoom-in',
          )}
        />
      </div>
      {label && status === 'shown' && measured && !actualSize && (
        <div
          className={clsx(
            'pointer-events-none absolute inset-0 flex',
            PREVIEW_SPACE,
          )}
        >
          <div className="@container-size flex flex-1">
            <div
              className="m-auto flex items-start justify-end p-2"
              style={fittedSize(measured)}
            >
              <div className="pointer-events-auto">{label}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
