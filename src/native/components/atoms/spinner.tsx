import { ActivityIndicator } from 'react-native'
import type { Colors } from '@memomori-app/shade/native/lib/colors'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function Spinner({
  size = 'small',
  color = 'muted',
}: {
  size?: 'small' | 'large'
  color?: keyof Colors
}) {
  const { colors } = useTheme()
  return <ActivityIndicator size={size} color={colors[color]} />
}
