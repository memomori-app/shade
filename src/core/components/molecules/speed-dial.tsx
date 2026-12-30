import { type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { SCRIM_CLASS } from '@memomori-app/shade/core/components/atoms/scrim'
import {
  FabAnchor,
  FabButton,
} from '@memomori-app/shade/core/components/molecules/fab'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const miniFabIconClass =
  'flex items-center justify-center size-10 rounded-full bg-surface text-foreground cursor-pointer border border-line shadow-floating hover:bg-surface-hover disabled:opacity-50 disabled:cursor-default'

export function FabAction({
  label,
  icon: Icon,
  onClick,
  disabled,
}: {
  label: string
  icon: LucideIcon
  onClick: () => void
  disabled: boolean
}) {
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
  open,
  close,
  toggle,
  pending,
  children,
}: {
  label: string
  icon: ReactNode
  open: boolean
  close: () => void
  toggle: () => void
  pending: boolean
  children: ReactNode
}) {
  return (
    <>
      {open && (
        <div
          className={`fixed inset-0 z-30 animate-in fade-in duration-150 ${SCRIM_CLASS}`}
          onClick={close}
        />
      )}
      <FabAnchor>
        <Stack align="end" gap={3}>
          {children}
          <FabButton
            label={label}
            expanded={open}
            pending={pending}
            onClick={toggle}
          >
            {icon}
          </FabButton>
        </Stack>
      </FabAnchor>
    </>
  )
}
