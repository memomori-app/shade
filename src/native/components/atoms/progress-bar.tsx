import { View } from 'react-native'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export function ProgressBar({
  label,
  ratio,
  valueText,
  danger = false,
  thin = false,
}: {
  label: string
  ratio: number
  valueText?: string
  danger?: boolean
  thin?: boolean
}) {
  const { colors } = useTheme()
  const percent = Math.min(100, Math.max(0, ratio * 100))
  return (
    <View
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-valuetext={valueText}
      style={{
        height: thin ? 4 : 8,
        borderRadius: thin ? 0 : 4,
        overflow: 'hidden',
        backgroundColor: colors.surfaceActive,
      }}
    >
      <View
        style={{
          height: '100%',
          width: `${percent}%`,
          backgroundColor: danger ? colors.destructive : colors.primary,
        }}
      />
    </View>
  )
}
