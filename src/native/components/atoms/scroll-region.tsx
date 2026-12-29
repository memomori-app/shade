import { ScrollView, type ScrollViewProps } from 'react-native'

export function ScrollRegion(
  props: Omit<ScrollViewProps, 'style' | 'contentContainerStyle'>,
) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      {...props}
      style={{ flex: 1 }}
    />
  )
}
