import { View } from 'react-native'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

const orientations = {
  horizontal: { height: 1, marginVertical: 4 },
  vertical: { width: 1, height: 20, marginHorizontal: 4 },
}

export function Divider({
  orientation = 'horizontal',
}: {
  orientation?: keyof typeof orientations
}) {
  const { colors } = useTheme()
  return (
    <View
      aria-hidden
      style={[
        orientations[orientation],
        { flexShrink: 0, backgroundColor: colors.surfaceActive },
      ]}
    />
  )
}
