import { memo, useState, type ReactNode } from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import ChevronDown from 'lucide-react-native/icons/chevron-down'
import ChevronRight from 'lucide-react-native/icons/chevron-right'
import Folder from 'lucide-react-native/icons/folder'
import FolderOpen from 'lucide-react-native/icons/folder-open'
import X from 'lucide-react-native/icons/x'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'
import { Overlay } from '@memomori-app/shade/native/components/atoms/overlay'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { SearchInput } from '@memomori-app/shade/native/components/molecules/search-input'
import type { Icon as IconType } from '@memomori-app/shade/native/lib/icon'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

const INDENT = 20

export type FolderPickerRow = {
  id: string
  label: string
  detail?: string | null
  tag?: string
  Icon?: IconType
  depth?: number
  expanded?: boolean
  busy?: boolean
  disabled?: boolean
}

export function FolderPicker<Row extends FolderPickerRow>({
  open,
  title,
  label,
  placeholder,
  query,
  onQueryChange,
  searching = false,
  tree = false,
  rows,
  onPick,
  onToggle,
  onClose,
  onClosed,
  children,
}: {
  open: boolean
  title: string
  label: string
  placeholder: string
  query: string
  onQueryChange: (query: string) => void
  searching?: boolean
  tree?: boolean
  rows: readonly Row[]
  onPick: (row: Row) => void
  onToggle: (row: Row) => void
  onClose: () => void
  onClosed?: () => void
  children?: ReactNode
}) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const latest = useLatest({ onPick, onToggle })
  const [handlers] = useState(() => ({
    pick: (row: Row) => latest.current.onPick(row),
    toggle: (row: Row) => latest.current.onToggle(row),
  }))

  return (
    <Overlay
      open={open}
      onClose={onClose}
      onClosed={onClosed}
      label={title}
      placement="page"
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingLeft: 16,
          paddingRight: 8,
          paddingTop: 12,
        }}
      >
        <Text variant="heading" truncate fill>
          {title}
        </Text>
        <IconButton label="Close" Icon={X} onPress={onClose} />
      </View>
      <SearchInput
        autoFocus={false}
        label={label}
        placeholder={placeholder}
        value={query}
        loading={searching}
        onChange={onQueryChange}
      />
      <FlatList
        data={rows}
        keyExtractor={(row) => row.id}
        renderItem={({ item }) => (
          <PickerRow
            row={item}
            tree={tree}
            onPick={handlers.pick}
            onToggle={handlers.toggle}
          />
        )}
        ListFooterComponent={<>{children}</>}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={{ flex: 1, borderTopWidth: 1, borderColor: colors.line }}
        contentContainerStyle={{
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        }}
      />
    </Overlay>
  )
}

function PickerRowInner<Row extends FolderPickerRow>({
  row,
  tree,
  onPick,
  onToggle,
}: {
  row: Row
  tree: boolean
  onPick: (row: Row) => void
  onToggle: (row: Row) => void
}) {
  const { colors } = useTheme()
  const { label, detail, tag, expanded, busy = false, disabled = false } = row
  const Icon = row.Icon ?? (expanded ? FolderOpen : Folder)
  const Chevron = expanded ? ChevronDown : ChevronRight

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: tree ? (row.depth ?? 0) * INDENT + 4 : 0,
      }}
    >
      {tree &&
        (expanded === undefined ? (
          <View style={{ width: 36 }} />
        ) : (
          <IconButton
            label={`${expanded ? 'Collapse' : 'Expand'} ${label}`}
            tone="muted"
            Icon={Chevron}
            onPress={() => onToggle(row)}
          />
        ))}
      <Pressable
        role="button"
        aria-disabled={disabled}
        aria-busy={busy}
        disabled={disabled}
        onPress={() => onPick(row)}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          minHeight: 44,
          paddingLeft: tree ? 4 : 16,
          paddingRight: 16,
          backgroundColor: pressed ? colors.surfaceHover : 'transparent',
        })}
      >
        <View style={{ width: 20, alignItems: 'center' }}>
          {busy ? <Spinner /> : <Icon size={18} color={colors.faint} />}
        </View>
        <Text variant="item" color={disabled ? 'muted' : 'foreground'} truncate>
          {label}
        </Text>
        <Text variant="caption" color="faint" truncate fill>
          {detail}
        </Text>
        {tag && (
          <Text variant="caption" color="faint">
            {tag}
          </Text>
        )}
      </Pressable>
    </View>
  )
}

const PickerRow = memo(PickerRowInner) as typeof PickerRowInner
