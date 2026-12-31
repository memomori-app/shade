import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { UploadFailed } from '@memomori-app/shade/file/components/organisms/upload-failed'
import type { UploadEntry } from '@memomori-app/shade/file/state/domain/upload'

const MB = 1_000_000
const entries: UploadEntry[] = ['beach.png', 'sunset.png'].map(
  (fileName, id) => ({
    id,
    fileName,
    size: 3 * MB,
    loaded: 0,
    status: 'failed',
    error: null,
  }),
)

export default function Failed() {
  const [shown, setShown] = useState(false)
  const close = () => setShown(false)

  return (
    <>
      <Button variant="outline" onClick={() => setShown(true)}>
        Upload 6 files
      </Button>
      {shown &&
        createPortal(
          <UploadFailed
            title="2 of 6 files didn’t upload"
            description="The connection dropped."
            entries={entries}
            actions={
              <Button size="sm" onClick={close}>
                Retry 2 files
              </Button>
            }
            onClose={close}
          />,
          document.body,
        )}
    </>
  )
}
