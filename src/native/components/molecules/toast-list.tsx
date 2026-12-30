import { useEffect, useState } from 'react'
import { AccessibilityInfo, Platform, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import X from 'lucide-react-native/icons/x'
import { useCountdown } from '@memomori-app/shade/core/hooks/use-countdown'
import type {
  Toast,
  ToastListProps,
} from '@memomori-app/shade/core/state/contexts/toast-store'
import { alpha } from '@memomori-app/shade/native/lib/colors'
import { Flex } from '@memomori-app/shade/native/components/atoms/flex'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

const MAX_SHOWN = 5

export function ToastList({ toasts, onDismiss }: ToastListProps) {
  const insets = useSafeAreaInsets()
  return (
    <View
      pointerEvents="box-none"
      aria-live="polite"
      style={{
        position: 'absolute',
        top: insets.top + 16,
        left: 16,
        right: 16,
        alignItems: 'flex-end',
        gap: 8,
      }}
    >
      {toasts.map((toast, index) => (
        <ToastCard
          key={toast.id}
          toast={toast}
          hidden={index < toasts.length - MAX_SHOWN}
          onDismiss={() => onDismiss(toast.id)}
        />
      ))}
    </View>
  )
}

function ToastCard({
  toast: { message, description, duration = Infinity, action },
  hidden,
  onDismiss,
}: {
  toast: Toast
  hidden: boolean
  onDismiss: () => void
}) {
  const { colors } = useTheme()
  const [held, setHeld] = useState(false)
  const release = () => setHeld(false)
  useCountdown(duration, held || Boolean(action?.pending), onDismiss)

  useEffect(() => {
    if (Platform.OS === 'ios')
      AccessibilityInfo.announceForAccessibility(
        [message, description].filter(Boolean).join('. '),
      )
  }, [message, description])

  return (
    <View
      onTouchStart={() => setHeld(true)}
      onTouchEnd={release}
      onTouchCancel={release}
      style={{
        display: hidden ? 'none' : 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        maxWidth: 384,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1,
        borderRadius: 8,
        borderColor: colors.primaryHover,
        backgroundColor: colors.primary,
        boxShadow: '0 8 12 -3 #0000001a',
      }}
    >
      <View style={{ flexShrink: 1 }}>
        <Flex align="center" gap={3} wrap>
          <View style={{ flexShrink: 1 }}>
            <Text variant={description ? 'label' : 'body'} color="onPrimary">
              {message}
            </Text>
            {description && (
              <View style={{ marginTop: 2, opacity: 0.75 }}>
                <Text color="onPrimary">{description}</Text>
              </View>
            )}
          </View>
          {action && (
            <Pressable
              role="button"
              aria-busy={action.pending}
              disabled={action.pending}
              hitSlop={10}
              onPress={action.onClick}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 10,
                paddingVertical: 2,
                borderWidth: 1,
                borderRadius: 4,
                borderColor: alpha(colors.onPrimary, 0.25),
                backgroundColor: pressed ? colors.primaryHover : 'transparent',
              })}
            >
              {action.pending && <Spinner color="onPrimary" />}
              <Text variant="label" color="onPrimary">
                {action.label}
              </Text>
            </Pressable>
          )}
        </Flex>
      </View>
      {(action || description) && (
        <Pressable
          role="button"
          aria-label="Dismiss"
          hitSlop={10}
          onPress={onDismiss}
          style={{ padding: 3, marginRight: -4 }}
        >
          <X size={14} color={alpha(colors.onPrimary, 0.6)} />
        </Pressable>
      )}
    </View>
  )
}
