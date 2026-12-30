import { useId, type ReactNode } from 'react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export function ControlSection({
  title,
  control,
  children,
}: {
  title: string
  control: ReactNode
  children?: ReactNode
}) {
  const id = useId()

  return (
    <Stack as="section" gap={1.5} aria-labelledby={id}>
      <div className="flex min-h-9 items-center gap-2">
        <h3 id={id} className="min-w-0 flex-1 truncate text-base">
          {title}
        </h3>
        {control}
      </div>
      {children}
    </Stack>
  )
}

export function SwitchSection({
  title,
  checked,
  pending = false,
  disabled = false,
  action,
  onCheckedChange,
  children,
}: {
  title: string
  checked: boolean
  pending?: boolean
  disabled?: boolean
  action?: ReactNode
  onCheckedChange: (checked: boolean) => void
  children?: ReactNode
}) {
  return (
    <ControlSection
      title={title}
      control={
        <>
          {pending && <Spinner size={14} />}
          {action}
          <Switch
            aria-label={title}
            checked={checked}
            disabled={pending || disabled}
            onCheckedChange={onCheckedChange}
          />
        </>
      }
    >
      {children}
    </ControlSection>
  )
}
