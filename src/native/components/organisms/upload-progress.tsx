import { memo, useState } from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import ChevronDown from 'lucide-react-native/icons/chevron-down'
import CircleCheck from 'lucide-react-native/icons/circle-check'
import CircleX from 'lucide-react-native/icons/circle-x'
import Upload from 'lucide-react-native/icons/upload'
import X from 'lucide-react-native/icons/x'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import {
  getBaseName,
  parentDirectoryPath,
} from '@memomori-app/shade/core/utils/path'
import { useUploadStatus } from '@memomori-app/shade/file/hooks/use-upload-status'
import {
  uploadDetail,
  type UploadEntry,
  type UploadStatus,
  type UploadSummary,
} from '@memomori-app/shade/file/state/domain/upload'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'
import { Overlay } from '@memomori-app/shade/native/components/atoms/overlay'
import { ProgressBar } from '@memomori-app/shade/native/components/atoms/progress-bar'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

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
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const latest = useLatest(onRemove)
  const [remove] = useState(() => (id: number) => latest.current(id))
  const { ordered, ratio, failed, totals, minimized, setMinimized } =
    useUploadStatus(entries, summary)

  return (
    <>
      {minimized && (
        <UploadPill
          count={`${summary.finished}/${summary.total}`}
          ratio={ratio}
          failed={failed}
          onPress={() => setMinimized(false)}
        />
      )}
      <Overlay
        open={!minimized}
        onClose={() => setMinimized(true)}
        label="Uploads"
        placement="bottom"
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingLeft: 16,
            paddingRight: 8,
            paddingVertical: 12,
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="heading">
              {summary.allDone ? 'Uploads' : 'Uploading'}
            </Text>
            <Text variant="caption" numeric truncate>
              {totals}
            </Text>
          </View>
          <IconButton
            label="Minimize"
            size="toolbar"
            Icon={ChevronDown}
            onPress={() => setMinimized(true)}
          />
          <IconButton
            label="Close"
            size="toolbar"
            Icon={X}
            disabled={!summary.allDone}
            onPress={onClose}
          />
        </View>
        <ProgressBar
          label="Upload progress"
          ratio={ratio}
          danger={failed}
          thin
        />
        {summary.halted && (
          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderColor: colors.dangerLine,
              backgroundColor: colors.dangerSurface,
            }}
          >
            <Text color="dangerStrong">{summary.halted}</Text>
          </View>
        )}
        <FlatList
          data={ordered}
          keyExtractor={(entry) => String(entry.id)}
          renderItem={({ item }) => (
            <UploadRow entry={item} onRemove={remove} />
          )}
          style={{ flexGrow: 0, flexShrink: 1 }}
        />
        {!summary.allDone || failed ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: Math.max(insets.bottom, 12),
              borderTopWidth: 1,
              borderColor: colors.line,
            }}
          >
            <Text variant="caption" color="danger" fill>
              {summary.failed > 0 &&
                `${summary.failed.toLocaleString()} failed`}
            </Text>
            {failed && (
              <Button variant="outline" onPress={onRetryFailed}>
                Retry failed
              </Button>
            )}
            {!summary.allDone && (
              <Button variant="outline" onPress={onCancel}>
                Cancel
              </Button>
            )}
          </View>
        ) : (
          <View style={{ height: insets.bottom }} />
        )}
      </Overlay>
    </>
  )
}

function UploadPill({
  count,
  ratio,
  failed,
  onPress,
}: {
  count: string
  ratio: number
  failed: boolean
  onPress: () => void
}) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const content = failed ? 'onDestructive' : 'onPrimary'
  return (
    <Pressable
      role="button"
      aria-label={`Show uploads, ${count}`}
      onPress={onPress}
      style={{
        position: 'absolute',
        right: 16,
        bottom: insets.bottom + 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 48,
        paddingHorizontal: 16,
        overflow: 'hidden',
        borderRadius: 24,
        backgroundColor: failed ? colors.destructive : colors.primary,
      }}
    >
      <View
        aria-hidden
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          height: 4,
          width: `${Math.min(1, ratio) * 100}%`,
          opacity: 0.5,
          backgroundColor: colors[content],
        }}
      />
      <Upload size={18} color={colors[content]} />
      <Text variant="label" numeric color={content}>
        {count}
      </Text>
    </Pressable>
  )
}

function StatusIcon({ status }: { status: UploadStatus }) {
  const { colors } = useTheme()
  if (status === 'uploading') return <Spinner color="faint" />
  return status === 'completed' ? (
    <CircleCheck size={18} color={colors.success} />
  ) : (
    <CircleX size={18} color={colors.dangerSoft} />
  )
}

const UploadRow = memo(function UploadRow({
  entry,
  onRemove,
}: {
  entry: UploadEntry
  onRemove: (id: number) => void
}) {
  const { colors } = useTheme()
  const name = getBaseName(entry.fileName)
  const directory = parentDirectoryPath(entry.fileName)
  const detail = uploadDetail(entry)
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        paddingLeft: 16,
        paddingRight: 8,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderColor: colors.lineSubtle,
      }}
    >
      <View style={{ width: 20, alignItems: 'center' }}>
        <StatusIcon status={entry.status} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text color="foreground" truncate>
          {name}
        </Text>
        {directory && (
          <Text variant="caption" truncate>
            {directory}
          </Text>
        )}
        {detail && (
          <Text
            variant="caption"
            numeric
            color={entry.status === 'failed' ? 'danger' : 'muted'}
          >
            {detail}
          </Text>
        )}
      </View>
      <IconButton
        label={`Remove ${name}`}
        tone="muted"
        Icon={X}
        onPress={() => onRemove(entry.id)}
      />
    </View>
  )
})
