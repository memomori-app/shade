import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native'
import { useHeldWhileClosed } from '@memomori-app/shade/core/hooks/use-held-while-closed'
import { alpha } from '@memomori-app/shade/native/lib/colors'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

export type OverlayProps = {
  open: boolean
  onClose: () => void
  onClosed?: () => void
  label: string
  children: ReactNode
}

const fromBottom = {
  axis: 'translateY',
  from: 1,
  frame: { justifyContent: 'flex-end' },
} as const

const bottomPanel = {
  width: '100%',
  borderTopWidth: 1,
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
} as const

const placements = {
  bottom: { ...fromBottom, panel: { ...bottomPanel, maxHeight: '90%' } },
  page: { ...fromBottom, panel: { ...bottomPanel, height: '90%' } },
  center: {
    axis: 'translateY',
    from: 0,
    frame: { justifyContent: 'center', alignItems: 'center' },
    panel: {
      width: '90%',
      maxWidth: 448,
      maxHeight: '90%',
      borderWidth: 1,
      borderRadius: 8,
    },
  },
  left: {
    axis: 'translateX',
    from: -1,
    frame: { alignItems: 'flex-start' },
    panel: { width: 288, maxWidth: '85%', height: '100%', borderRightWidth: 1 },
  },
  right: {
    axis: 'translateX',
    from: 1,
    frame: { alignItems: 'flex-end' },
    panel: { width: 288, maxWidth: '85%', height: '100%', borderLeftWidth: 1 },
  },
} as const

export function Overlay({
  open,
  onClose,
  onClosed,
  label: labelProp,
  placement,
  drag,
  children,
}: OverlayProps & {
  placement: keyof typeof placements
  drag?: Animated.Value
}) {
  const { colors } = useTheme()
  const { width, height } = useWindowDimensions()
  const [progress] = useState(() => new Animated.Value(0))
  const label = useHeldWhileClosed(open, labelProp)
  const content = useHeldWhileClosed(open, children)
  const [visible, setVisible] = useState(open)
  const wasVisible = useRef(visible)
  if (open && !visible) setVisible(true)

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    })
    animation.start(({ finished }) => {
      if (finished && !open) setVisible(false)
    })
    return () => animation.stop()
  }, [open, progress])

  useEffect(() => {
    if (Platform.OS === 'android' && wasVisible.current && !visible)
      onClosed?.()
    wasVisible.current = visible
  }, [visible, onClosed])

  const { axis, from, frame, panel } = placements[placement]
  const distance = from * (axis === 'translateX' ? width : height)
  const offset = useMemo(
    () =>
      Animated.add(
        progress.interpolate({
          inputRange: [0, 1],
          outputRange: [distance, 0],
        }),
        drag ?? 0,
      ),
    [progress, distance, drag],
  )

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      onDismiss={onClosed}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
        <Pressable
          aria-label="Close"
          role="button"
          onPress={onClose}
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: alpha(colors.overlay, 0.25) },
          ]}
        />
      </Animated.View>
      <KeyboardAvoidingView
        behavior="padding"
        pointerEvents="box-none"
        style={[{ flex: 1 }, frame]}
      >
        <Animated.View
          role="dialog"
          aria-modal
          aria-label={label}
          onAccessibilityEscape={onClose}
          style={[
            {
              overflow: 'hidden',
              backgroundColor: colors.surface,
              borderColor: colors.line,
              opacity: from === 0 ? progress : 1,
              transform:
                axis === 'translateX'
                  ? [{ translateX: offset }]
                  : [{ translateY: offset }],
            },
            panel,
          ]}
        >
          {content}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
