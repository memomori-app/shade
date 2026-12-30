import type { ReactNode } from 'react'
import { View } from 'react-native'
import { Text } from '@memomori-app/shade/native/components/atoms/text'

export function SettingRow({
  label,
  disabled = false,
  indent = false,
  children,
}: {
  label: string
  disabled?: boolean
  indent?: boolean
  children: ReactNode
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        minHeight: 44,
        paddingLeft: indent ? 16 : 0,
      }}
    >
      <View style={{ flex: 1, opacity: disabled ? 0.5 : 1 }}>
        <Text variant={indent ? 'body' : 'label'}>{label}</Text>
      </View>
      {children}
    </View>
  )
}
