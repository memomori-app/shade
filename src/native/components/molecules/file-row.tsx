import { memo } from 'react'
import { Pressable, View } from 'react-native'
import { parentDirectoryPath } from '@memomori-app/shade/core/utils/path'
import {
  entryMeta,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { Timestamp } from '@memomori-app/shade/native/components/atoms/timestamp'
import { EntryIcon } from '@memomori-app/shade/native/components/molecules/entry-icon'
import { EntryTrailing } from '@memomori-app/shade/native/components/molecules/entry-trailing'
import { alpha } from '@memomori-app/shade/native/lib/colors'
import {
  displayName,
  type EntryItemProps,
} from '@memomori-app/shade/native/lib/entry'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export const ROW_HEIGHT = 60

function FileRowInner<Entry extends ListEntry>({
  entry,
  name = displayName(entry),
  time,
  showLocation = false,
  selected,
  selecting,
  renderIcon,
  renderMark,
  onPress,
  onLongPress,
  onOpenMenu,
}: EntryItemProps<Entry> & {
  time?: (entry: Entry) => number | null
  showLocation?: boolean
}) {
  const { colors } = useTheme()
  const location = showLocation ? parentDirectoryPath(entry.path) : null
  const meta = entryMeta(entry)

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: ROW_HEIGHT,
        paddingRight: 8,
        backgroundColor: selected ? alpha(colors.shade, 0.08) : 'transparent',
      }}
    >
      <Pressable
        role={selecting ? 'checkbox' : 'button'}
        aria-checked={selecting ? selected : undefined}
        delayLongPress={350}
        onPress={() => onPress(entry)}
        onLongPress={onLongPress && (() => onLongPress(entry))}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'stretch',
          gap: 12,
          paddingLeft: 16,
          paddingRight: 8,
          paddingVertical: 8,
          backgroundColor: pressed ? colors.surfaceHover : 'transparent',
        })}
      >
        <EntryIcon entry={entry} renderIcon={renderIcon} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text variant="item" truncate>
              {name}
            </Text>
            {renderMark?.(entry)}
          </View>
          <Text variant="caption" truncate>
            {time && <Timestamp at={time(entry)} empty="—" />}
            {time && meta && ' · '}
            {meta}
            {location && ` · in ${location}`}
          </Text>
        </View>
      </Pressable>
      <EntryTrailing
        name={name}
        selecting={selecting}
        selected={selected}
        onOpenMenu={onOpenMenu && (() => onOpenMenu(entry))}
      />
    </View>
  )
}

export const FileRow = memo(FileRowInner) as typeof FileRowInner
