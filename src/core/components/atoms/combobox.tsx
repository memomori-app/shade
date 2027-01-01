import { useState } from 'react'
import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { Check, ChevronDown, Search } from 'lucide-react'
import { clsx } from 'clsx'
import { surfaceClass } from '@memomori-app/shade/core/components/atoms/surface'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { useCloseOnBack } from '@memomori-app/shade/core/hooks/use-close-on-back'

const looks = {
  box: 'h-9 w-full min-w-40 justify-between rounded border border-line bg-surface-raised pl-3 pr-2 hover:border-line-hover data-[popup-open]:border-line-hover',
  plain:
    'relative min-w-0 max-w-full justify-end rounded hover:underline underline-offset-4 pointer-coarse:after:absolute pointer-coarse:after:-inset-3',
}

const rowClass =
  'flex w-full cursor-pointer items-start gap-2 rounded px-2 py-1.5 text-left outline-none select-none pointer-coarse:py-2.5'

export type ComboboxOption<T extends string> = {
  value: T
  label: string
  description?: string
  disabled?: boolean
}

export function Combobox<T extends string>({
  value,
  options,
  onValueChange,
  look = 'box',
  search,
  action,
  'aria-label': ariaLabel,
}: {
  value: T
  options: readonly ComboboxOption<T>[]
  onValueChange: (value: T) => void
  look?: keyof typeof looks
  search?: { label: string; empty: string }
  action?: { label: string; onClick: () => void }
  'aria-label': string
}) {
  const [open, setOpen] = useState(false)
  useCloseOnBack(open, () => setOpen(false))
  const selected = options.find((option) => option.value === value) ?? null

  return (
    <BaseCombobox.Root
      open={open}
      onOpenChange={setOpen}
      items={options}
      value={selected}
      autoHighlight
      onValueChange={(next) => {
        if (next) onValueChange(next.value)
      }}
    >
      <BaseCombobox.Trigger
        aria-label={`${ariaLabel}: ${selected?.label ?? value}`}
        className={clsx(
          'inline-flex cursor-pointer items-center gap-2 text-sm text-foreground transition-colors duration-150 select-none',
          looks[look],
        )}
      >
        <span className="truncate">{selected?.label ?? value}</span>
        <ChevronDown size={14} className="shrink-0 text-muted" />
      </BaseCombobox.Trigger>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner
          className="z-overlay outline-none"
          sideOffset={4}
          align={look === 'plain' ? 'end' : 'start'}
        >
          <BaseCombobox.Popup
            aria-label={ariaLabel}
            initialFocus={(interaction) =>
              interaction !== 'touch' || search === undefined
            }
            className={clsx(
              surfaceClass(),
              'flex max-h-[min(var(--available-height),24rem)] w-max max-w-[min(var(--available-width),24rem)] min-w-[max(var(--anchor-width),16rem)] origin-[var(--transform-origin)] flex-col text-sm transition-[opacity,scale] duration-150 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0',
            )}
          >
            <div
              className={
                search
                  ? 'flex shrink-0 items-center gap-2 border-b border-line px-3 text-muted'
                  : 'sr-only'
              }
            >
              <Search size={14} className="shrink-0" />
              <BaseCombobox.Input
                aria-label={search?.label ?? ariaLabel}
                placeholder={search?.label}
                readOnly={!search}
                inputMode={search ? undefined : 'none'}
                className="h-10 min-w-0 flex-1 border-none bg-transparent text-base text-foreground outline-none placeholder:text-faint sm:text-sm"
              />
            </div>
            {search && (
              <BaseCombobox.Empty className="p-3 text-muted empty:hidden">
                {search.empty}
              </BaseCombobox.Empty>
            )}
            <BaseCombobox.List className="min-h-0 flex-1 overflow-y-auto p-1 empty:hidden">
              {(option: ComboboxOption<T>) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  disabled={option.disabled}
                  className={clsx(
                    rowClass,
                    'text-secondary data-[highlighted]:bg-surface-hover data-[highlighted]:text-foreground data-[selected]:text-foreground data-[disabled]:cursor-default data-[disabled]:bg-transparent data-[disabled]:text-muted',
                  )}
                >
                  <span className="flex h-5 w-4 shrink-0 items-center">
                    <BaseCombobox.ItemIndicator>
                      <Check size={14} />
                    </BaseCombobox.ItemIndicator>
                  </span>
                  <div className="min-w-0">
                    <div className="truncate">{option.label}</div>
                    {option.description && (
                      <Text variant="description">{option.description}</Text>
                    )}
                  </div>
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
            {action && (
              <div className="shrink-0 border-t border-line p-1">
                <button
                  type="button"
                  className={clsx(
                    rowClass,
                    'pl-8 text-secondary hover:bg-surface-hover hover:text-foreground focus-visible:bg-surface-hover focus-visible:text-foreground',
                  )}
                  onClick={() => {
                    setOpen(false)
                    action.onClick()
                  }}
                >
                  {action.label}
                </button>
              </div>
            )}
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  )
}
