import { ScrollView, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  Overlay,
  type OverlayProps,
} from '@memomori-app/shade/native/components/atoms/overlay'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { Text } from '@memomori-app/shade/native/components/atoms/text'

const CENTERED_FROM = 1024

export function Dialog({
  title,
  description,
  children,
  ...props
}: Omit<OverlayProps, 'label'> & { title: string; description?: string }) {
  const insets = useSafeAreaInsets()
  const centered = useWindowDimensions().width >= CENTERED_FROM

  return (
    <Overlay
      {...props}
      label={title}
      placement={centered ? 'center' : 'bottom'}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={{ flexGrow: 0 }}
        contentContainerStyle={{
          gap: 16,
          padding: 24,
          paddingBottom: centered ? 24 : Math.max(insets.bottom, 24),
        }}
      >
        <Stack gap={2}>
          <Text variant="title">{title}</Text>
          {description && <Text variant="description">{description}</Text>}
        </Stack>
        {children}
      </ScrollView>
    </Overlay>
  )
}
