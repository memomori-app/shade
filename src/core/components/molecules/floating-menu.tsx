import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { SCRIM_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'
import {
  FloatingAnchor,
  FloatingButton,
} from '@memomori-app/shade/core/components/molecules/floating-button'
import { useCloseOnBack } from '@memomori-app/shade/core/hooks/use-close-on-back'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const actionIconClass =
  'flex items-center justify-center size-10 rounded-full bg-surface-raised text-foreground border border-line shadow-floating group-hover/action:bg-surface-hover'

export type FloatingMenuAction = {
  label: string
  icon: LucideIcon
  onClick: () => void
}

function Action({
  label,
  icon: Icon,
  onClick,
  disabled,
}: FloatingMenuAction & { disabled: boolean }) {
  return (
    <button
      type="button"
      className="group/action pointer-events-auto mr-2 flex cursor-pointer items-center gap-2 rounded-full disabled:cursor-default disabled:opacity-50"
      onClick={onClick}
      disabled={disabled}
    >
      <span className="text-sm font-medium text-on-overlay">{label}</span>
      <span className={actionIconClass}>
        <Icon size={18} />
      </span>
    </button>
  )
}

export function FloatingMenu({
  label,
  icon,
  actions,
  open,
  onOpenChange,
  pending = false,
}: {
  label: string
  icon: ReactNode
  actions: FloatingMenuAction[]
  open: boolean
  onOpenChange: (open: boolean) => void
  pending?: boolean
}) {
  useCloseOnBack(open, () => onOpenChange(false))

  return (
    <>
      {open && (
        <div
          className={`fixed inset-0 z-30 scrim-enter ${SCRIM_CLASS}`}
          onClick={() => onOpenChange(false)}
        />
      )}
      <FloatingAnchor>
        <Stack align="end" gap={3}>
          {open &&
            actions.map((action) => (
              <Action
                key={action.label}
                {...action}
                disabled={pending}
                onClick={() => {
                  onOpenChange(false)
                  action.onClick()
                }}
              />
            ))}
          <FloatingButton
            label={label}
            expanded={open}
            pending={pending}
            onClick={() => onOpenChange(!open)}
          >
            {icon}
          </FloatingButton>
        </Stack>
      </FloatingAnchor>
    </>
  )
}
