import { useId, type ReactNode } from 'react'
import { clsx } from 'clsx'

export function SettingsRow({
  label,
  disabled = false,
  indent = false,
  children,
}: {
  label: string
  disabled?: boolean
  indent?: boolean
  children: (ids: { id: string; labelId: string }) => ReactNode
}) {
  const id = useId()
  const labelId = `${id}-label`

  return (
    <div className="flex min-h-10 items-center justify-between gap-4">
      <label
        id={labelId}
        htmlFor={id}
        className={clsx(
          indent && 'ml-4',
          disabled ? 'opacity-50' : '[&:has(+[role=switch])]:cursor-pointer',
        )}
      >
        {label}
      </label>
      {children({ id, labelId })}
    </div>
  )
}
