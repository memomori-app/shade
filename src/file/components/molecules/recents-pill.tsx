import { Clock3 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'

export function RecentsPill({
  pressed,
  onChange,
}: {
  pressed: boolean
  onChange: (pressed: boolean) => void
}) {
  return (
    <Button
      variant={pressed ? 'default' : 'outline'}
      size="sm"
      pill
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
    >
      <Clock3 size={14} />
      Recents
    </Button>
  )
}
