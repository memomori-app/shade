import { clsx } from 'clsx'
import { DocumentSkeleton } from '@memomori-app/shade/core/components/atoms/document-skeleton'
import { skeletonStatus } from '@memomori-app/shade/core/lib/skeleton-status'
import { CsvSkeleton } from '@memomori-app/shade/file/components/atoms/csv-skeleton'
import {
  ImageSkeleton,
  type ImageSize,
} from '@memomori-app/shade/file/components/atoms/image-skeleton'
import { ModelSkeleton } from '@memomori-app/shade/file/components/atoms/model-skeleton'
import { PdfSkeleton } from '@memomori-app/shade/file/components/atoms/pdf-skeleton'
import {
  AudioSkeleton,
  VideoSkeleton,
} from '@memomori-app/shade/file/components/atoms/player-skeleton'
import type { FileKind } from '@memomori-app/shade/file/utils/file-kind'

export type FileSkeletonKind = FileKind | 'code' | 'unknown'

const ON_SURFACE: ReadonlySet<FileSkeletonKind> = new Set([
  'markdown',
  'code',
  'drawing',
  'table',
  'map',
  'calendar',
  'canvas',
])

export function FileSkeleton({
  kind,
  size,
  maxWidth,
}: {
  kind: FileSkeletonKind
  size?: ImageSize
  maxWidth?: string
}) {
  return (
    <div
      className={clsx(
        'flex min-h-0 w-full flex-1 flex-col overflow-hidden',
        ON_SURFACE.has(kind) ? 'bg-surface' : 'bg-surface-subtle',
      )}
    >
      <KindSkeleton kind={kind} size={size} maxWidth={maxWidth} />
    </div>
  )
}

function KindSkeleton({
  kind,
  size,
  maxWidth,
}: {
  kind: FileSkeletonKind
  size?: ImageSize
  maxWidth?: string
}) {
  switch (kind) {
    case 'image':
    case 'drawing':
      return <ImageSkeleton size={size} />
    case 'video':
      return <VideoSkeleton />
    case 'audio':
      return <AudioSkeleton />
    case 'model':
      return <ModelSkeleton />
    case 'pdf':
      return <PdfSkeleton />
    case 'markdown':
    case 'calendar':
      return <DocumentSkeleton />
    case 'code':
      return <DocumentSkeleton variant="code" />
    case 'ebook':
      return (
        <div
          className="mx-auto min-h-0 w-full flex-1 overflow-hidden bg-surface"
          style={{ maxWidth }}
        >
          <DocumentSkeleton />
        </div>
      )
    case 'table':
      return (
        <div
          className="mx-auto flex min-h-0 w-full flex-1 flex-col px-4"
          style={{ maxWidth }}
        >
          <CsvSkeleton />
        </div>
      )
    case 'canvas':
    case 'map':
      return (
        <div
          {...skeletonStatus}
          className="skeleton-enter pointer-events-none mx-auto flex min-h-0 w-full flex-1"
          style={{ maxWidth }}
        >
          <div className="skeleton-bar skeleton-sweep flex-1" />
        </div>
      )
    case 'unknown':
      return null
  }
}
