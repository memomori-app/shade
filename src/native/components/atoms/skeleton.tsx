import { useEffect, useState } from 'react'
import { Animated, type DimensionValue } from 'react-native'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function Skeleton({
  width = '100%',
  height = 3,
}: {
  width?: DimensionValue
  height?: number
}) {
  const { colors } = useTheme()
  const [opacity] = useState(() => new Animated.Value(1))

  useEffect(() => {
    const fade = (toValue: number) =>
      Animated.timing(opacity, {
        toValue,
        duration: 1000,
        useNativeDriver: true,
      })
    const pulse = Animated.loop(Animated.sequence([fade(0.5), fade(1)]))
    pulse.start()
    return () => pulse.stop()
  }, [opacity])

  return (
    <Animated.View
      aria-hidden
      style={{
        width: typeof width === 'number' ? width * 4 : width,
        height: height * 4,
        maxWidth: '100%',
        flexShrink: 0,
        borderRadius: 2,
        backgroundColor: colors.surfaceActive,
        opacity,
      }}
    />
  )
}
