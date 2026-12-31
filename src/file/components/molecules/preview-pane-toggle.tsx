import { PanelRight } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'

export function PreviewPaneToggle({
  enabled,
  onChange,
}: {
  enabled: boolean
  onChange: (enabled: boolean) => void
}) {
  return (
    <IconButton
      size="toolbar"
      tone={enabled ? undefined : 'muted'}
      active={enabled}
      label="Preview pane"
      title={enabled ? 'Hide preview' : 'Show preview'}
      aria-pressed={enabled}
      onClick={() => onChange(!enabled)}
    >
      <PanelRight />
    </IconButton>
  )
}
