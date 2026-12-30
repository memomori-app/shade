import { useEffect } from 'react'
import { BackHandler, View } from 'react-native'
import EllipsisVertical from 'lucide-react-native/icons/ellipsis-vertical'
import ListChecks from 'lucide-react-native/icons/list-checks'
import X from 'lucide-react-native/icons/x'
import { useLatest } from '@memomori-app/shade/core/hooks/use-latest'
import { IconButton } from '@memomori-app/shade/native/components/atoms/icon-button'
import { Text } from '@memomori-app/shade/native/components/atoms/text'
import { ActionMenu } from '@memomori-app/shade/native/components/molecules/action-menu'
import type { MenuAction } from '@memomori-app/shade/native/lib/menu-action'

const MAX_BUTTONS = 3

export function SelectionToolbar({
  count,
  onClear,
  actions,
  allSelected = false,
  onToggleSelectAll,
}: {
  count: number
  onClear: () => void
  actions: readonly MenuAction[]
  allSelected?: boolean
  onToggleSelectAll?: () => void
}) {
  const clear = useLatest(onClear)
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        clear.current()
        return true
      },
    )
    return () => subscription.remove()
  }, [clear])

  const fits =
    actions.length <= MAX_BUTTONS && actions.every(({ Icon }) => Icon)
  const shown = fits
    ? actions
    : actions.filter(({ Icon }) => Icon).slice(0, MAX_BUTTONS - 1)
  const rest = actions.filter((action) => !shown.includes(action))

  return (
    <View
      role="toolbar"
      aria-label="Selection"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 44,
        paddingHorizontal: 8,
      }}
    >
      <IconButton
        label="Clear selection"
        size="toolbar"
        Icon={X}
        onPress={onClear}
      />
      <Text variant="item" numeric truncate fill aria-live="polite">
        {`${count.toLocaleString()} selected`}
      </Text>
      {onToggleSelectAll && (
        <IconButton
          label={allSelected ? 'Deselect all' : 'Select all'}
          size="toolbar"
          active={allSelected}
          Icon={ListChecks}
          onPress={onToggleSelectAll}
        />
      )}
      {shown.map(
        ({ key, label, Icon, danger, pending, disabled, onPress }) =>
          Icon && (
            <IconButton
              key={key}
              label={label}
              size="toolbar"
              tone={danger ? 'danger' : undefined}
              Icon={Icon}
              pending={pending}
              disabled={disabled}
              onPress={onPress}
            />
          ),
      )}
      {rest.length > 0 && (
        <ActionMenu
          actions={rest}
          trigger={(open) => (
            <IconButton
              label="More actions"
              size="toolbar"
              Icon={EllipsisVertical}
              onPress={open}
            />
          )}
        />
      )}
    </View>
  )
}
