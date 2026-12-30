import { Lock, Upload } from 'lucide-react'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'

const icons = {
  add: <Upload size={16} />,
  locked: <Lock size={16} />,
  busy: <Spinner size={16} />,
}

const ABOVE_EDGE_PX = 48

export function DropLabel({
  at,
  icon = 'add',
  children,
}: {
  at?: { left: number; bottom: number }
  icon?: keyof typeof icons
  children: string
}) {
  return (
    <div
      role="status"
      className="pointer-events-none fixed z-toast flex max-w-80 -translate-x-1/2 items-center gap-2 rounded-full bg-selected px-4 py-2 text-sm font-medium text-surface shadow-floating [&_svg]:shrink-0"
      style={{
        left: at?.left ?? '50%',
        bottom: (at?.bottom ?? 0) + ABOVE_EDGE_PX,
      }}
    >
      {icons[icon]}
      <span className="truncate">{children}</span>
    </div>
  )
}
