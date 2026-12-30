import { Pressable, View } from 'react-native'
import type { SelectOption } from '@memomori-app/shade/native/lib/select-option'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function SegmentedControl<T extends string>({
  value,
  options,
  onValueChange,
  'aria-label': ariaLabel,
}: {
  value: T
  options: readonly SelectOption<T>[]
  onValueChange: (value: T) => void
  'aria-label': string
}) {
  const { colors } = useTheme()
  return (
    <View
      role="radiogroup"
      aria-label={ariaLabel}
      style={{
        flexDirection: 'row',
        flexShrink: 0,
        padding: 2,
        borderWidth: 1,
        borderRadius: 6,
        borderColor: colors.line,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={selected}
            hitSlop={{ top: 6, bottom: 6 }}
            onPress={() => onValueChange(option.value)}
            style={({ pressed }) => ({
              height: 32,
              justifyContent: 'center',
              paddingHorizontal: 12,
              borderRadius: 4,
              backgroundColor: selected
                ? colors.surfaceActive
                : pressed
                  ? colors.surfaceSubtle
                  : 'transparent',
            })}
          >
            <Text
              variant={selected ? 'label' : 'body'}
              color={selected ? 'emphasis' : 'secondary'}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
