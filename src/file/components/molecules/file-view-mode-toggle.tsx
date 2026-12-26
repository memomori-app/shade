import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@memomori-app/shade/core/components/atoms/tooltip'
import {
  FILE_VIEW_MODE_OPTIONS,
  nextFileViewMode,
  type FileViewMode,
} from '@memomori-app/shade/file/state/domain/file-view-mode'

export function FileViewModeToggle({
  mode,
  onSelect,
}: {
  mode: FileViewMode
  onSelect: (mode: FileViewMode) => void
}) {
  const { icon: Icon } = FILE_VIEW_MODE_OPTIONS[mode]
  const next = nextFileViewMode(mode)
  const action = `Switch to ${FILE_VIEW_MODE_OPTIONS[next].label.toLowerCase()}`

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <IconButton
            variant="outline"
            size="md"
            label={action}
            onClick={() => onSelect(next)}
          />
        }
      >
        <Icon size={14} />
      </TooltipTrigger>
      <TooltipContent>{action}</TooltipContent>
    </Tooltip>
  )
}
