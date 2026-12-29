import { Search } from 'lucide-react'

export function SearchFieldButton({
  label,
  onClick,
}: {
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className="flex items-center gap-3 w-full h-11 mb-3 px-3 rounded-lg border border-line bg-surface-hover text-base text-faint cursor-text"
      onClick={onClick}
    >
      <Search size={18} className="shrink-0" />
      {label}
    </button>
  )
}
