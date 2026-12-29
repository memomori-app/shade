import type { ReactNode } from 'react'
import { View } from 'react-native'
import type { StatusTagTone } from '@memomori-app/shade/core/components/atoms/status-tag'
import { alpha } from '@memomori-app/shade/native/lib/colors'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'
import { Text } from '@memomori-app/shade/native/components/atoms/text'

const contentColors = {
  neutral: 'muted',
  success: 'successStrong',
  danger: 'dangerStrong',
} as const

export function StatusTag({
  tone = 'neutral',
  children,
}: {
  tone?: StatusTagTone
  children: ReactNode
}) {
  const { colors } = useTheme()
  const toneStyles = {
    neutral: { borderColor: colors.lineHover },
    success: {
      borderColor: alpha(colors.success, 0.25),
      backgroundColor: alpha(colors.success, 0.1),
    },
    danger: {
      borderColor: colors.dangerLine,
      backgroundColor: colors.dangerSurface,
    },
  }
  return (
    <View
      style={[
        {
          flexShrink: 0,
          borderWidth: 1,
          borderRadius: 4,
          paddingHorizontal: 6,
        },
        toneStyles[tone],
      ]}
    >
      <Text variant="overline" color={contentColors[tone]}>
        {children}
      </Text>
    </View>
  )
}
