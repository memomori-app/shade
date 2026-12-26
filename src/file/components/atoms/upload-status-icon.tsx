import { CheckCircle2, XCircle } from 'lucide-react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import type { UploadStatus } from '@memomori-app/shade/file/state/domain/upload'

export function UploadStatusIcon({ status }: { status: UploadStatus }) {
  switch (status) {
    case 'uploading':
      return (
        <span className="text-faint">
          <Spinner size={16} />
        </span>
      )
    case 'completed':
      return <CheckCircle2 size={16} className="shrink-0 text-success" />
    case 'failed':
      return <XCircle size={16} className="shrink-0 text-danger-soft" />
  }
}
