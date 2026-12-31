import type { ComponentProps, Ref } from 'react'
import clsx from 'clsx'

type CellInputProps = Pick<
  ComponentProps<'textarea'>,
  'onKeyDown' | 'onBlur' | 'onCopy' | 'onCut' | 'onPaste' | 'aria-label'
> & {
  value: string
  onType: (value: string) => void
  open: boolean
  alignRight: boolean
  inHeader?: boolean
  inputRef: Ref<HTMLTextAreaElement>
}

export function CellInput({
  value,
  onType,
  open,
  alignRight,
  inHeader,
  inputRef,
  ...events
}: CellInputProps) {
  return (
    <div
      className={clsx(
        'absolute top-0 left-0 z-1 min-h-full w-full px-2',
        open
          ? 'bg-surface outline-2 -outline-offset-2 outline-selected'
          : 'pointer-events-none opacity-0',
      )}
    >
      <textarea
        ref={inputRef}
        rows={value.split('\n').length}
        wrap="off"
        spellCheck={false}
        autoCapitalize="off"
        value={value}
        onChange={(event) => onType(event.target.value)}
        className={clsx(
          'block w-full resize-none overflow-hidden bg-transparent py-1 font-[inherit] leading-5 whitespace-pre tabular-nums outline-none pointer-coarse:text-base pointer-coarse:leading-5',
          alignRight && 'text-right',
          !inHeader && 'scroll-mt-8.5',
        )}
        {...events}
      />
    </div>
  )
}
