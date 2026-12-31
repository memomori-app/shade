import { Fragment, type RefObject } from 'react'
import type { EditorView } from '@codemirror/view'
import {
  MenuItem,
  MenuSeparator,
  Submenu,
} from '@memomori-app/shade/core/components/atoms/menu'
import type {
  LayoutAction,
  LayoutGroups,
} from '@memomori-app/shade/markdown/lib/layout-tools'

const ICON_SIZE = 16

function ActionItem({
  action: { label, Icon, run, checked, danger, disabled },
  viewRef,
}: {
  action: LayoutAction
  viewRef: RefObject<EditorView | null>
}) {
  const checks =
    checked === undefined
      ? {}
      : { role: 'menuitemcheckbox', 'aria-checked': checked }
  return (
    <MenuItem
      {...checks}
      danger={danger}
      disabled={disabled}
      onClick={() => {
        if (viewRef.current) run(viewRef.current)
      }}
    >
      <Icon
        size={ICON_SIZE}
        style={{ visibility: checked === false ? 'hidden' : undefined }}
      />
      {label}
    </MenuItem>
  )
}

export function LayoutItems({
  groups,
  viewRef,
}: {
  groups: LayoutGroups
  viewRef: RefObject<EditorView | null>
}) {
  return groups.map((items, index) => (
    <Fragment key={index}>
      {index > 0 && <MenuSeparator />}
      {items.map((item) =>
        'items' in item ? (
          <Submenu
            key={item.label}
            label={item.label}
            icon={<item.Icon size={ICON_SIZE} />}
          >
            {item.items.map((action) => (
              <ActionItem
                key={action.label}
                action={action}
                viewRef={viewRef}
              />
            ))}
          </Submenu>
        ) : (
          <ActionItem key={item.label} action={item} viewRef={viewRef} />
        ),
      )}
    </Fragment>
  ))
}
