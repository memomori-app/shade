import { useState } from 'react'
import { clsx } from 'clsx'
import { ThumbnailFallback } from '@memomori-app/shade/file/components/atoms/thumbnail-fallback'
import { useResetOn } from '@memomori-app/shade/core/hooks/use-reset-on'
import { blurhashDataUrl } from '@memomori-app/shade/core/lib/image-placeholder'

const MIN_SHOWN = 2 / 3

function losesTooMuch(image: HTMLImageElement): boolean {
  const { naturalWidth, naturalHeight, clientWidth, clientHeight } = image
  const fit =
    (naturalWidth * clientHeight) / (naturalHeight * Math.max(clientWidth, 1))
  return Math.min(fit, 1 / fit) < MIN_SHOWN
}

export function ImageThumbnail({
  thumbnailUrl,
  blurhash,
  fallbackExtension,
  fallbackIconSize,
  fit = 'contain',
  alt,
}: {
  thumbnailUrl: string | null
  blurhash: string | null
  fallbackExtension: string
  fallbackIconSize?: number
  fit?: 'contain' | 'cover' | 'auto'
  alt: string
}) {
  const [outcome, setOutcome] = useState<'loaded' | 'failed' | null>(null)
  const [whole, setWhole] = useState(false)
  useResetOn(thumbnailUrl ?? '', () => setOutcome(null))
  const loaded = outcome === 'loaded'
  const placeholder = blurhash && !loaded ? blurhashDataUrl(blurhash) : null

  if (!thumbnailUrl && !blurhash) {
    return (
      <ThumbnailFallback
        extension={fallbackExtension}
        iconSize={fallbackIconSize}
      />
    )
  }

  return (
    <div className="relative w-full h-full">
      {placeholder && (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full"
        />
      )}
      {!placeholder && outcome === null && (
        <div
          aria-hidden
          className="absolute inset-0 animate-pulse bg-surface-hover motion-reduce:animate-none"
        />
      )}
      {thumbnailUrl &&
        (outcome === 'failed' ? (
          <div className="absolute inset-0">
            <ThumbnailFallback
              extension={fallbackExtension}
              iconSize={fallbackIconSize}
            />
          </div>
        ) : (
          <img
            src={thumbnailUrl}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={(event) => {
              setWhole(losesTooMuch(event.currentTarget))
              setOutcome('loaded')
            }}
            onError={() => setOutcome('failed')}
            className={clsx(
              'absolute inset-0 w-full h-full transition-opacity duration-200',
              fit === 'contain' || (fit === 'auto' && whole)
                ? 'object-contain'
                : 'object-cover',
              fit === 'auto' && whole && 'p-2',
              loaded ? 'opacity-100' : 'opacity-0',
            )}
          />
        ))}
    </div>
  )
}
