import { Fragment, useEffect, useState } from 'react'
import {
  Animated,
  PanResponder,
  Pressable,
  ScrollView,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import type { Icon as IconType } from '@memomori-app/shade/native/lib/icon'
import type { MenuAction } from '@memomori-app/shade/native/lib/menu-action'
import { Divider } from '@memomori-app/shade/native/components/atoms/divider'
import {
  Overlay,
  type OverlayProps,
} from '@memomori-app/shade/native/components/atoms/overlay'
import { Spinner } from '@memomori-app/shade/native/components/atoms/spinner'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

const DISMISS_DISTANCE = 80
const DISMISS_SPEED = 0.8

function useDragToClose(open: boolean, onClose: () => void) {
  const close = useLatest(onClose)
  const [drag] = useState(() => new Animated.Value(0))
  const [responder] = useState(() => {
    const settle = () =>
      Animated.spring(drag, { toValue: 0, useNativeDriver: true }).start()
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, { dy }) => dy > 4,
      onPanResponderMove: (_, { dy }) => drag.setValue(Math.max(0, dy)),
      onPanResponderRelease: (_, { dy, vy }) => {
        if (dy > DISMISS_DISTANCE || vy > DISMISS_SPEED) close.current()
        else settle()
      },
      onPanResponderTerminate: settle,
    })
  })

  useEffect(() => {
    if (open) drag.setValue(0)
  }, [open, drag])

  return { drag, handlers: responder.panHandlers }
}

export function Sheet({
  side = 'bottom',
  open,
  onClose,
  title,
  children,
  ...props
}: Omit<OverlayProps, 'label'> & {
  side?: 'bottom' | 'left' | 'right'
  title?: string
}) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { drag, handlers } = useDragToClose(open, onClose)
  const fromBottom = side === 'bottom'

  return (
    <Overlay
      {...props}
      open={open}
      onClose={onClose}
      label={title ?? 'Actions'}
      placement={side}
      drag={fromBottom ? drag : undefined}
    >
      {fromBottom && (
        <View {...handlers} style={{ paddingTop: 8, paddingBottom: 4 }}>
          <View
            aria-hidden
            style={{
              alignSelf: 'center',
              width: 40,
              height: 4,
              borderRadius: 2,
              backgroundColor: colors.surfaceStrong,
            }}
          />
          {title && (
            <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
              <Text variant="description" strong>
                {title}
              </Text>
            </View>
          )}
        </View>
      )}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={{ flexGrow: fromBottom ? 0 : 1 }}
        contentContainerStyle={{
          padding: 8,
          paddingTop: fromBottom ? 8 : insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 8),
        }}
      >
        {children}
      </ScrollView>
    </Overlay>
  )
}

export function SheetItem({
  Icon,
  label,
  trailing,
  danger = false,
  selected,
  pending = false,
  disabled = false,
  onPress,
}: Omit<MenuAction, 'key' | 'separatorBefore'> & {
  Icon?: IconType
  selected?: boolean
}) {
  const { colors } = useTheme()
  const color = danger ? 'danger' : 'foreground'
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-selected={selected}
      aria-busy={pending}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: 8,
        opacity: disabled ? 0.6 : 1,
        backgroundColor: pressed ? colors.surfaceHover : 'transparent',
      })}
    >
      {pending ? (
        <Spinner color={color} />
      ) : (
        Icon && <Icon size={20} color={colors[color]} />
      )}
      <Text variant="item" color={color} strong={selected} fill>
        {label}
      </Text>
      {trailing}
    </Pressable>
  )
}

export function SheetActions({
  actions,
  onSelect,
}: {
  actions: readonly MenuAction[]
  onSelect: (action: Pick<MenuAction, 'onPress'>) => void
}) {
  return actions.map(({ key, separatorBefore, ...action }) => (
    <Fragment key={key}>
      {separatorBefore && <Divider />}
      <SheetItem {...action} onPress={() => onSelect(action)} />
    </Fragment>
  ))
}
