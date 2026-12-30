import { useEffect, useState } from 'react'
import { Animated, Pressable } from 'react-native'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

const TRAVEL = 18

export function Switch({
  checked,
  onCheckedChange,
  disabled = false,
  'aria-label': ariaLabel,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  'aria-label': string
}) {
  const { colors } = useTheme()
  const [offset] = useState(() => new Animated.Value(checked ? TRAVEL : 0))

  useEffect(() => {
    const slide = Animated.timing(offset, {
      toValue: checked ? TRAVEL : 0,
      duration: 150,
      useNativeDriver: true,
    })
    slide.start()
    return () => slide.stop()
  }, [checked, offset])

  return (
    <Pressable
      role="switch"
      aria-label={ariaLabel}
      aria-checked={checked}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={9}
      onPress={() => onCheckedChange(!checked)}
      style={{
        flexShrink: 0,
        width: 44,
        height: 26,
        padding: 2,
        borderWidth: 1,
        borderRadius: 13,
        borderColor: checked ? colors.lineSelected : colors.lineStrong,
        backgroundColor: checked ? colors.primary : colors.surfaceActive,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Animated.View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: checked ? colors.onPrimary : colors.surface,
          transform: [{ translateX: offset }],
        }}
      />
    </Pressable>
  )
}
