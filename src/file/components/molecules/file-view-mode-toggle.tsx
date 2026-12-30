import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import {
  FILE_VIEW_MODE_OPTIONS,
  FILE_VIEW_MODES,
  type FileViewMode,
} from '@memomori-app/shade/file/state/domain/file-view-mode'

export function FileViewModeToggle({
  mode,
  onSelect,
}: {
  mode: FileViewMode
  onSelect: (mode: FileViewMode) => void
}) {
  return (
    <div role="group" aria-label="Layout" className="flex shrink-0 gap-0.5">
      {FILE_VIEW_MODES.map((option) => {
        const { label, icon: Icon } = FILE_VIEW_MODE_OPTIONS[option]
        const active = option === mode
        return (
          <IconButton
            key={option}
            size="toolbar"
            tone={active ? undefined : 'muted'}
            active={active}
            label={label}
            title={label}
            aria-pressed={active}
            onClick={() => onSelect(option)}
          >
            <Icon />
          </IconButton>
        )
      })}
    </div>
  )
}
