import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { SCRIM_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'
import {
  FabAnchor,
  FabButton,
} from '@memomori-app/shade/core/components/molecules/fab'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const miniFabIconClass =
  'flex items-center justify-center size-10 rounded-full bg-surface text-foreground cursor-pointer border border-line shadow-floating hover:bg-surface-hover disabled:opacity-50 disabled:cursor-default'

export type SpeedDialAction = {
  label: string
  icon: LucideIcon
  onClick: () => void
}

function Action({
  label,
  icon: Icon,
  onClick,
  disabled,
}: SpeedDialAction & { disabled: boolean }) {
  return (
    <div className="pointer-events-auto flex items-center gap-2 mr-2">
      <span className="text-sm font-medium text-on-overlay">{label}</span>
      <button
        type="button"
        aria-label={label}
        className={miniFabIconClass}
        onClick={onClick}
        disabled={disabled}
      >
        <Icon size={18} />
      </button>
    </div>
  )
}

export function SpeedDial({
  label,
  icon,
  actions,
  open,
  onOpenChange,
  pending = false,
}: {
  label: string
  icon: ReactNode
  actions: SpeedDialAction[]
  open: boolean
  onOpenChange: (open: boolean) => void
  pending?: boolean
}) {
  return (
    <>
      {open && (
        <div
          className={`fixed inset-0 z-30 animate-in fade-in duration-150 ${SCRIM_CLASS}`}
          onClick={() => onOpenChange(false)}
        />
      )}
      <FabAnchor>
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
          <FabButton
            label={label}
            expanded={open}
            pending={pending}
            onClick={() => onOpenChange(!open)}
          >
            {icon}
          </FabButton>
        </Stack>
      </FabAnchor>
    </>
  )
}
