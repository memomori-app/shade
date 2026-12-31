import type { ReactNode } from 'react'
import { CircleAlert, X } from 'lucide-react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { formatSize } from '@memomori-app/shade/core/utils/format'
import { getBaseName, getExtension } from '@memomori-app/shade/core/utils/path'
import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { UploadRows } from '@memomori-app/shade/file/components/molecules/upload-rows'
import type { UploadEntry } from '@memomori-app/shade/file/state/domain/upload'

export function UploadFailed({
  title,
  description,
  entries = [],
  actions,
  onClose,
}: {
  title: string
  description?: string
  entries?: readonly UploadEntry[]
  actions?: ReactNode
  onClose: () => void
}) {
  return (
    <div
      role="alert"
      className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-floating flex max-h-[60dvh] flex-col gap-3 overflow-hidden rounded-lg border border-line bg-surface-raised p-4 shadow-floating sm:left-auto sm:w-96 lg:right-6 lg:bottom-6"
    >
      <div className="flex items-start gap-2.5">
        <CircleAlert size={18} className="mt-0.5 shrink-0 text-danger" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 wrap-anywhere">
          <Text as="span" strong>
            {title}
          </Text>
          {description && (
            <Text as="span" variant="description">
              {description}
            </Text>
          )}
        </div>
        <div className="-mt-1 -mr-1.5">
          <IconButton size="sm" label="Close" onClick={onClose}>
            <X />
          </IconButton>
        </div>
      </div>
      {entries.length > 0 && (
        <div className="-mx-4 min-h-0 flex-1 overflow-y-auto border-y border-line">
          <UploadRows entries={entries}>
            {(entry) => <FailedRow entry={entry} />}
          </UploadRows>
        </div>
      )}
      {actions && (
        <Flex gap={2} justify="end">
          {actions}
        </Flex>
      )}
    </div>
  )
}

function FailedRow({ entry }: { entry: UploadEntry }) {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5">
      <span className="shrink-0 text-muted">
        <FileIcon extension={getExtension(entry.fileName)} size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <Text as="div" truncate>
          {getBaseName(entry.fileName)}
        </Text>
        {entry.error && (
          <Text as="div" variant="caption">
            {entry.error}
          </Text>
        )}
      </div>
      <span className="shrink-0 text-xs text-muted tabular-nums">
        {formatSize(entry.size)}
      </span>
    </div>
  )
}
