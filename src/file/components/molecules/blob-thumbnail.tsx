import { useState } from 'react'
import { clsx } from 'clsx'
import { ThumbnailFallback } from '@memomori-app/shade/file/components/atoms/thumbnail-fallback'
import { blurhashDataUrl } from '@memomori-app/shade/core/lib/image-placeholder'

export function BlobThumbnail({
  thumbnailUrl,
  blurhash,
  fallbackExtension,
  fallbackIconSize,
  alt,
}: {
  thumbnailUrl: string | null
  blurhash: string | null
  fallbackExtension: string
  fallbackIconSize?: number
  alt: string
}) {
  const [image, setImage] = useState({
    url: thumbnailUrl,
    loaded: false,
    failed: false,
  })
  if (image.url !== thumbnailUrl) {
    setImage({ url: thumbnailUrl, loaded: false, failed: false })
  }
  const { loaded, failed } = image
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
    <div className="w-full h-full">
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
          (failed ? (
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
              onLoad={() => setImage({ ...image, loaded: true })}
              onError={() => setImage({ ...image, failed: true })}
              className={clsx(
                'absolute inset-0 w-full h-full object-contain transition-opacity duration-200',
                loaded ? 'opacity-100' : 'opacity-0',
              )}
            />
          ))}
      </div>
    </div>
  )
}
