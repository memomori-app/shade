import { PanelRight } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@memomori-app/shade/core/components/atoms/tooltip'

export function PreviewModeToggle({
  enabled,
  onChange,
}: {
  enabled: boolean
  onChange: (enabled: boolean) => void
}) {
  return (
    <div className="hidden lg:block">
      <Tooltip>
        <TooltipTrigger
          render={
            <IconButton
              variant="outline"
              size="md"
              active={enabled}
              label="Preview pane"
              aria-pressed={enabled}
              onClick={() => onChange(!enabled)}
            />
          }
        >
          <PanelRight size={14} />
        </TooltipTrigger>
        <TooltipContent>Preview pane</TooltipContent>
      </Tooltip>
    </div>
  )
}
