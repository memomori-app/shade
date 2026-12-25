import type { ComponentProps } from 'react'
import { Search } from 'lucide-react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

type SearchInputProps = Omit<
  ComponentProps<'input'>,
  'value' | 'onChange' | 'className'
> & {
  value: string
  onChange: (value: string) => void
  label?: string
  loading?: boolean
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search all files',
  label = 'Search files',
  loading = false,
  ...props
}: SearchInputProps) {
  return (
    <div className="flex items-center gap-3 shrink-0 h-14 px-4 cursor-text">
      <span className="flex items-center justify-center size-4 shrink-0 text-faint">
        {loading ? <Spinner size={16} /> : <Search size={16} />}
      </span>
      <input
        className="flex-1 min-w-0 bg-transparent border-none outline-none text-foreground text-base font-[inherit] [font-variant-ligatures:none] placeholder:text-faint"
        placeholder={placeholder}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus
        {...props}
      />
    </div>
  )
}
