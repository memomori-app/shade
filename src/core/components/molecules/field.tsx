import type { ReactNode } from 'react'
import { Field as BaseField } from '@base-ui/react/field'
import { clsx } from 'clsx'

export function Field({
  label,
  labelHidden = false,
  action,
  hint,
  error,
  children,
}: {
  label: ReactNode
  labelHidden?: boolean
  action?: ReactNode
  hint?: ReactNode
  error?: ReactNode
  children: ReactNode
}) {
  return (
    <BaseField.Root
      invalid={Boolean(error)}
      className="flex w-full flex-col gap-1.5"
    >
      <div
        className={clsx(
          'flex items-center justify-between gap-2',
          labelHidden && 'sr-only',
        )}
      >
        <BaseField.Label className="text-sm font-medium">
          {label}
        </BaseField.Label>
        {action}
      </div>
      {children}
      {error ? (
        <BaseField.Error match role="alert" className="m-0 text-sm text-danger">
          {error}
        </BaseField.Error>
      ) : (
        hint && (
          <BaseField.Description
            aria-live="polite"
            className="m-0 text-sm text-muted"
          >
            {hint}
          </BaseField.Description>
        )
      )}
    </BaseField.Root>
  )
}
