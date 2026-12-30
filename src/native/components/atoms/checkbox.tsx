import { Pressable, View } from 'react-native'
import Check from 'lucide-react-native/icons/check'
import Minus from 'lucide-react-native/icons/minus'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function Checkbox({
  checked,
  indeterminate = false,
  onCheckedChange,
  disabled = false,
  label,
  labelHidden = false,
}: {
  checked: boolean
  indeterminate?: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  label: string
  labelHidden?: boolean
}) {
  const { colors } = useTheme()
  const filled = checked || indeterminate
  const Mark = indeterminate ? Minus : Check

  return (
    <Pressable
      role="checkbox"
      aria-label={label}
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={12}
      onPress={() => onCheckedChange(!checked)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          width: 20,
          height: 20,
          borderWidth: 1.5,
          borderRadius: 4,
          borderColor: filled ? colors.lineSelected : colors.lineMuted,
          backgroundColor: filled ? colors.primary : 'transparent',
        }}
      >
        {filled && <Mark size={14} strokeWidth={3} color={colors.onPrimary} />}
      </View>
      {!labelHidden && <Text variant="description">{label}</Text>}
    </Pressable>
  )
}
