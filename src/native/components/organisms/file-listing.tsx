import { useState, type ReactNode } from 'react'
import {
  FlatList,
  RefreshControl,
  useWindowDimensions,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import TriangleAlert from 'lucide-react-native/icons/triangle-alert'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import {
  UPDATED_COLUMN,
  type FileColumn,
} from '@memomori-app/shade/file/state/domain/columns'
import type { FileViewMode } from '@memomori-app/shade/file/state/domain/file-view-mode'
import {
  entryKey,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import type { ListingPagination } from '@memomori-app/shade/file/state/domain/listing'
import { Message } from '@memomori-app/shade/native/components/atoms/message'
import { SkeletonRows } from '@memomori-app/shade/native/components/atoms/skeleton'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'
import { ActionSheet } from '@memomori-app/shade/native/components/molecules/action-menu'
import { FileCard } from '@memomori-app/shade/native/components/molecules/file-card'
import {
  FileRow,
  ROW_HEIGHT,
} from '@memomori-app/shade/native/components/molecules/file-row'
import {
  displayName,
  type EntryRenderers,
} from '@memomori-app/shade/native/lib/entry'
import type { MenuAction } from '@memomori-app/shade/native/lib/menu-action'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

const GRID_PADDING = 16
const GRID_GAP = 16
const MIN_CARD_WIDTH = 192

function gridTrack(width: number) {
  const inner = width - GRID_PADDING * 2
  const columns = Math.max(
    2,
    Math.floor((inner + GRID_GAP) / (MIN_CARD_WIDTH + GRID_GAP)),
  )
  return {
    columns,
    cardWidth: Math.floor((inner - GRID_GAP * (columns - 1)) / columns),
  }
}

export function FileListing<Entry extends ListEntry>({
  listing,
  labels,
  entries,
  selected,
  selecting = selected.size > 0,
  onOpen,
  onToggleSelect,
  getActions,
  renameNames,
  timeColumn = UPDATED_COLUMN,
  showLocation = false,
  renderIcon,
  renderMark,
  renderThumbnail,
  viewMode = 'list',
  header,
  emptyState,
  pagination,
  refreshing = false,
  onRefresh,
  ready = true,
  isLoading = false,
  isPlaceholder = false,
  isError = false,
  onRetry,
}: EntryRenderers<Entry> & {
  listing: string
  labels: { loading: string; error: { title: string; description?: string } }
  entries: Entry[]
  selected: ReadonlySet<string>
  selecting?: boolean
  onOpen: (entry: Entry) => void
  onToggleSelect?: (entry: Entry) => void
  getActions?: (entry: Entry) => MenuAction[]
  renameNames?: ReadonlyMap<string, string>
  timeColumn?: FileColumn
  showLocation?: boolean
  renderThumbnail?: (entry: Entry) => ReactNode
  viewMode?: FileViewMode
  header?: ReactNode
  emptyState: ReactNode
  pagination?: ListingPagination
  refreshing?: boolean
  onRefresh?: () => void
  ready?: boolean
  isLoading?: boolean
  isPlaceholder?: boolean
  isError?: boolean
  onRetry?: () => void
}) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const window = useWindowDimensions()
  const [measured, setMeasured] = useState<number | null>(null)
  const [menu, setMenu] = useState<{ entry: Entry; open: boolean } | null>(null)

  const latest = useLatest({ ready, selecting, onOpen, onToggleSelect })
  const [handlers] = useState(() => ({
    press: (entry: Entry) => {
      const now = latest.current
      if (!now.ready) return
      if (now.selecting) now.onToggleSelect?.(entry)
      else now.onOpen(entry)
    },
    select: (entry: Entry) => {
      const now = latest.current
      if (now.ready) now.onToggleSelect?.(entry)
    },
    openMenu: (entry: Entry) => {
      if (latest.current.ready) setMenu({ entry, open: true })
    },
  }))

  const grid = viewMode === 'grid'
  const { columns, cardWidth } = gridTrack(measured ?? window.width)
  const pending = isLoading || isPlaceholder

  function renderItem({ item }: { item: Entry }) {
    const hasMenu = getActions !== undefined && getActions(item).length > 0
    const props = {
      entry: item,
      name: renameNames?.get(item.id),
      selected: selected.has(entryKey(item)),
      selecting,
      renderIcon,
      renderMark,
      onPress: handlers.press,
      onLongPress: onToggleSelect && handlers.select,
      onOpenMenu: hasMenu ? handlers.openMenu : undefined,
    }
    return grid ? (
      <FileCard
        {...props}
        width={cardWidth}
        renderThumbnail={renderThumbnail}
      />
    ) : (
      <FileRow {...props} time={timeColumn.time} showLocation={showLocation} />
    )
  }

  function renderEmpty() {
    if (isError && !pending)
      return (
        <Message
          Icon={TriangleAlert}
          title={labels.error.title}
          description={labels.error.description}
          onRetry={onRetry}
        />
      )
    if (!pending) return <>{emptyState}</>
    return (
      <View accessible aria-busy aria-label={labels.loading}>
        <SkeletonRows rowHeight={ROW_HEIGHT} />
      </View>
    )
  }

  return (
    <View
      style={{ flex: 1 }}
      onLayout={({ nativeEvent }) => setMeasured(nativeEvent.layout.width)}
    >
      <FlatList
        key={grid ? `${listing}:${columns}` : listing}
        data={entries}
        keyExtractor={entryKey}
        renderItem={renderItem}
        numColumns={grid ? columns : 1}
        columnWrapperStyle={grid ? { gap: GRID_GAP } : undefined}
        pointerEvents={isPlaceholder ? 'none' : 'auto'}
        aria-busy={pending}
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1, opacity: isPlaceholder ? 0.5 : 1 }}
        contentContainerStyle={[
          { paddingBottom: insets.bottom + 16 },
          grid &&
            entries.length > 0 && {
              gap: 24,
              paddingHorizontal: GRID_PADDING,
              paddingTop: 8,
            },
        ]}
        ListHeaderComponent={header ? <>{header}</> : undefined}
        ListEmptyComponent={renderEmpty()}
        ListFooterComponent={
          pagination?.isFetchingNextPage ? (
            <View style={{ paddingVertical: 16 }}>
              <Spinner />
            </View>
          ) : undefined
        }
        onEndReachedThreshold={2}
        onEndReached={() => {
          if (pagination?.hasNextPage && !pagination.isFetchingNextPage)
            pagination.onLoadMore()
        }}
        refreshControl={
          onRefresh && (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.muted}
              colors={[colors.foreground]}
              progressBackgroundColor={colors.surface}
            />
          )
        }
      />
      <ActionSheet
        open={menu?.open ?? false}
        title={
          menu
            ? (renameNames?.get(menu.entry.id) ?? displayName(menu.entry))
            : undefined
        }
        actions={menu && getActions ? getActions(menu.entry) : []}
        onClose={() => setMenu(menu && { ...menu, open: false })}
      />
    </View>
  )
}
