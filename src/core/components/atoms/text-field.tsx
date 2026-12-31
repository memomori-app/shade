import type { ComponentProps, ReactNode } from 'react'
import { Field } from '@base-ui/react/field'

export function TextField({
  suffix,
  type = 'text',
  ...props
}: Omit<ComponentProps<'input'>, 'className'> & { suffix?: ReactNode }) {
  return (
    <div className="flex h-9 w-full items-center rounded border border-line bg-surface-raised text-sm text-foreground focus-within:focus-ring has-[[aria-invalid=true]]:border-danger has-[:disabled]:opacity-50 pointer-coarse:text-base">
      <Field.Control
        type={type}
        className="h-full min-w-0 flex-1 bg-transparent px-3 font-[inherit] outline-none placeholder:text-faint"
        {...props}
      />
      {suffix && (
        <span className="shrink-0 pr-3 text-muted select-none">{suffix}</span>
      )}
    </div>
  )
}
