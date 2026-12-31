import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { UploadProgress } from '@memomori-app/shade/file/components/organisms/upload-progress'
import type { UploadEntry } from '@memomori-app/shade/file/state/domain/upload'

const MB = 1_000_000
const entries: UploadEntry[] = [
  {
    id: 1,
    fileName: 'beach.png',
    size: 3 * MB,
    loaded: 3 * MB,
    status: 'completed',
    error: null,
  },
  {
    id: 2,
    fileName: 'sunset.png',
    size: 40 * MB,
    loaded: 15 * MB,
    status: 'uploading',
    error: null,
  },
]

export default function Uploads() {
  const [startedAt, setStartedAt] = useState<number>()
  const close = () => setStartedAt(undefined)

  return (
    <>
      <Button variant="outline" onClick={() => setStartedAt(Date.now() - 9000)}>
        Upload 2 files
      </Button>
      {startedAt &&
        createPortal(
          <UploadProgress
            entries={entries}
            summary={{
              total: 2,
              finished: 1,
              failed: 0,
              bytesTotal: 43 * MB,
              bytesLoaded: 18 * MB,
              allDone: false,
              startedAt,
              halted: null,
            }}
            onClose={close}
            onCancel={close}
            onRemove={close}
            onRetryFailed={() => {}}
          />,
          document.body,
        )}
    </>
  )
}
