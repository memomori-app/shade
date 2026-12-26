import type { ChangeEvent, RefObject } from 'react'

export type UploadFileInputsProps = {
  uploadInputRef: RefObject<HTMLInputElement | null>
  directoryInputRef: RefObject<HTMLInputElement | null>
  onUploadChange: (e: ChangeEvent<HTMLInputElement>) => void
  onDirectoryChange: (e: ChangeEvent<HTMLInputElement>) => void
}

export function UploadFileInputs({
  uploadInputRef,
  directoryInputRef,
  onUploadChange,
  onDirectoryChange,
}: UploadFileInputsProps) {
  return (
    <>
      <input
        ref={uploadInputRef}
        type="file"
        multiple
        hidden
        onChange={onUploadChange}
      />
      <input
        ref={directoryInputRef}
        type="file"
        hidden
        onChange={onDirectoryChange}
        {...{ webkitdirectory: '' }}
      />
    </>
  )
}
