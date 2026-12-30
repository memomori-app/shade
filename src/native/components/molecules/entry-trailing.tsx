import { View } from 'react-native'
import Check from 'lucide-react-native/icons/check'
import EllipsisVertical from 'lucide-react-native/icons/ellipsis-vertical'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function EntryTrailing({
  name,
  selecting,
  selected,
  onOpenMenu,
}: {
  name: string
  selecting: boolean
  selected: boolean
  onOpenMenu?: () => void
}) {
  const { colors } = useTheme()
  if (!selecting)
    return (
      onOpenMenu && (
        <IconButton
          label={`Actions for ${name}`}
          tone="muted"
          Icon={EllipsisVertical}
          onPress={onOpenMenu}
        />
      )
    )

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: 36,
        height: 36,
      }}
    >
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 1.5,
          borderColor: selected ? colors.primary : colors.lineHover,
          backgroundColor: selected ? colors.primary : 'transparent',
        }}
      >
        {selected && (
          <Check size={14} strokeWidth={3} color={colors.onPrimary} />
        )}
      </View>
    </View>
  )
}
