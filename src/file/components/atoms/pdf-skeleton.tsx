import { DocumentSkeleton } from '@memomori-app/shade/core/components/atoms/document-skeleton'

const A4_RATIO = 595 / 842

export function PdfSkeleton({
  width = 'min(100%, 800px)',
}: {
  width?: number | string
}) {
  return (
    <div className="w-full px-2">
      <div
        className="mx-auto overflow-hidden rounded-sm bg-surface shadow-raised"
        style={{ width, aspectRatio: A4_RATIO }}
      >
        <DocumentSkeleton />
      </div>
    </div>
  )
}
