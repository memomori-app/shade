import { useState } from 'react'
import { clsx } from 'clsx'
import { ThumbnailFallback } from '@memomori-app/shade/file/components/atoms/thumbnail-fallback'
import { useResetOn } from '@memomori-app/shade/core/hooks/use-reset-on'
import { blurhashDataUrl } from '@memomori-app/shade/core/lib/image-placeholder'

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
  fit?: 'contain' | 'cover'
  alt: string
}) {
  const [outcome, setOutcome] = useState<'loaded' | 'failed' | null>(null)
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
            onLoad={() => setOutcome('loaded')}
            onError={() => setOutcome('failed')}
            className={clsx(
              'absolute inset-0 w-full h-full transition-opacity duration-200',
              fit === 'cover' ? 'object-cover' : 'object-contain',
              loaded ? 'opacity-100' : 'opacity-0',
            )}
          />
        ))}
    </div>
  )
}
