import { DocumentSkeleton } from '@memomori-app/shade/core/components/atoms/document-skeleton'

export default function LoadingNote() {
  return (
    <div className="h-full overflow-hidden p-6">
      <DocumentSkeleton />
    </div>
  )
}
