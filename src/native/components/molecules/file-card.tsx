import { memo, type ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import {
  entryMeta,
  type ListEntry,
} from '@memomori-app/shade/file/state/domain/list-entry'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { EntryIcon } from '@memomori-app/shade/native/components/molecules/entry-icon'
import { EntryTrailing } from '@memomori-app/shade/native/components/molecules/entry-trailing'
import {
  displayName,
  type EntryItemProps,
} from '@memomori-app/shade/native/lib/entry'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

function FileCardInner<Entry extends ListEntry>({
  entry,
  name = displayName(entry),
  width,
  selected,
  selecting,
  renderIcon,
  renderMark,
  renderThumbnail,
  onPress,
  onLongPress,
  onOpenMenu,
}: EntryItemProps<Entry> & {
  width: number
  renderThumbnail?: (entry: Entry) => ReactNode
}) {
  const { colors } = useTheme()

  return (
    <View style={{ width }}>
      <Pressable
        role={selecting ? 'checkbox' : 'button'}
        aria-label={name}
        aria-checked={selecting ? selected : undefined}
        delayLongPress={350}
        onPress={() => onPress(entry)}
        onLongPress={onLongPress && (() => onLongPress(entry))}
        style={({ pressed }) => ({
          alignItems: 'center',
          justifyContent: 'center',
          width,
          height: width,
          overflow: 'hidden',
          borderRadius: 8,
          borderWidth: 2,
          borderColor: selected ? colors.lineSelected : 'transparent',
          backgroundColor: pressed ? colors.surfaceHover : colors.surfaceSubtle,
        })}
      >
        {renderThumbnail?.(entry) ?? (
          <EntryIcon entry={entry} size={64} renderIcon={renderIcon} />
        )}
      </Pressable>
      <View
        style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 4 }}
      >
        <View style={{ flex: 1, minWidth: 0, paddingLeft: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text variant="body" color="foreground" truncate>
              {name}
            </Text>
            {renderMark?.(entry)}
          </View>
          <Text variant="caption" truncate>
            {entryMeta(entry)}
          </Text>
        </View>
        <EntryTrailing
          name={name}
          selecting={selecting}
          selected={selected}
          onOpenMenu={onOpenMenu && (() => onOpenMenu(entry))}
        />
      </View>
    </View>
  )
}

export const FileCard = memo(FileCardInner) as typeof FileCardInner
