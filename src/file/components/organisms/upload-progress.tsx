import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { useCallback, useState } from 'react'
import { ChevronDown, X } from 'lucide-react'
import type {
  UploadEntry,
  UploadSummary,
} from '@memomori-app/shade/file/state/domain/upload'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ProgressBar } from '@memomori-app/shade/core/components/atoms/progress-bar'
import type { ProgressStatus } from '@memomori-app/shade/core/components/atoms/circular-progress'
import { UploadProgressFab } from '@memomori-app/shade/file/components/molecules/upload-progress-fab'
import { UploadProgressRow } from '@memomori-app/shade/file/components/molecules/upload-progress-row'
import { useVirtualRows } from '@memomori-app/shade/core/hooks/use-virtual-rows'
import { useUploadStatus } from '@memomori-app/shade/file/hooks/use-upload-status'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'

const ESTIMATED_ROW_HEIGHT = 52

export function UploadProgress({
  entries,
  summary,
  onClose,
  onCancel,
  onRemove,
  onRetryFailed,
}: {
  entries: UploadEntry[]
  summary: UploadSummary
  onClose: () => void
  onCancel: () => void
  onRemove: (id: number) => void
  onRetryFailed: () => void
}) {
  const [minimized, setMinimized] = useState(false)
  const [batch, setBatch] = useState(summary.startedAt)
  if (batch !== summary.startedAt) {
    setBatch(summary.startedAt)
    setMinimized(false)
  }
  const { ordered, ratio, failed, totals } = useUploadStatus(entries, summary)
  const status: ProgressStatus = failed ? 'failure' : 'in-progress'

  if (minimized) {
    return (
      <UploadProgressFab
        finished={summary.finished}
        total={summary.total}
        ratio={ratio}
        status={status}
        onExpand={() => setMinimized(false)}
      />
    )
  }

  return (
    <div className="fixed inset-0 z-floating flex flex-col bg-surface lg:inset-auto lg:bottom-6 lg:right-6 lg:w-[28rem] lg:max-h-[calc(100vh-3rem)] lg:rounded-xl lg:border lg:border-line lg:shadow-2xl lg:overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-base font-semibold text-foreground">
            {summary.allDone ? 'Uploads' : 'Uploading'}
          </span>
          <Text as="span" variant="caption" numeric truncate>
            {totals}
          </Text>
        </div>
        <Flex gap={1} align="center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMinimized(true)}
            aria-label="Minimize"
            title="Minimize"
          >
            <ChevronDown size={18} />
            <span className="lg:hidden">Minimize</span>
          </Button>
          <IconButton
            size="sm"
            label="Close"
            onClick={onClose}
            disabled={!summary.allDone}
          >
            <X />
          </IconButton>
        </Flex>
      </div>

      <ProgressBar label="Upload progress" ratio={ratio} danger={failed} thin />

      {summary.halted && (
        <div className="px-4 py-2 text-sm text-danger-strong bg-danger-surface border-b border-danger-line">
          {summary.halted}
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <UploadRows entries={ordered} onRemove={onRemove} />
      </div>

      {(!summary.allDone || summary.failed > 0) && (
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-line">
          <span className="text-xs text-danger">
            {summary.failed > 0 && `${summary.failed.toLocaleString()} failed`}
          </span>
          <Flex gap={2} align="center">
            {summary.allDone && summary.failed > 0 && (
              <Button variant="outline" size="sm" onClick={onRetryFailed}>
                Retry failed
              </Button>
            )}
            {!summary.allDone && (
              <Button variant="outline" size="sm" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </Flex>
        </div>
      )}
    </div>
  )
}

function UploadRows({
  entries,
  onRemove,
}: {
  entries: UploadEntry[]
  onRemove: (id: number) => void
}) {
  const {
    containerRef,
    items,
    totalSize,
    scrollMargin,
    measureElement,
    prefixCount,
  } = useVirtualRows({
    count: entries.length,
    estimateSize: ESTIMATED_ROW_HEIGHT,
    getItemKey: useCallback((index: number) => entries[index].id, [entries]),
  })

  if (items === null) {
    const rows = prefixCount === null ? entries : entries.slice(0, prefixCount)
    return (
      <div ref={containerRef} className="relative divide-y divide-line-subtle">
        {rows.map((entry) => (
          <UploadProgressRow key={entry.id} entry={entry} onRemove={onRemove} />
        ))}
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative" style={{ height: totalSize }}>
      {items.map((item) => (
        <div
          key={item.key}
          data-index={item.index}
          ref={measureElement}
          className="absolute top-0 left-0 w-full border-b border-line-subtle"
          style={{ transform: `translateY(${item.start - scrollMargin}px)` }}
        >
          <UploadProgressRow entry={entries[item.index]} onRemove={onRemove} />
        </div>
      ))}
    </div>
  )
}
