import {
  sidePanelSections,
  type SidePanelLayout,
  type SidePanelPlacement,
} from '@memomori-app/shade/markdown/state/domain/types'
import type {
  EditorPreferences,
  EditorToggle,
} from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import {
  defaultSidePanels,
  placeSection,
  sameSidePanels,
  sidePanelSectionLabels,
} from '@memomori-app/shade/markdown/state/domain/side-panels'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { SegmentedControl } from '@memomori-app/shade/core/components/atoms/segmented-control'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { SettingRow } from '@memomori-app/shade/core/components/molecules/setting-row'
import { SettingsGroup } from '@memomori-app/shade/core/components/molecules/settings-group'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const placementOptions: { value: SidePanelPlacement; label: string }[] = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'off', label: 'Off' },
]

type EditorPreferencesProps = {
  preferences: EditorPreferences
  togglePreference: (key: EditorToggle) => void
  onSidePanelsChange: (layout: SidePanelLayout) => void
}

export function EditorPreferencesPanel({
  preferences,
  togglePreference,
  onSidePanelsChange,
}: EditorPreferencesProps) {
  const sidePanels = preferences.sidePanels

  function toggle(key: EditorToggle, label: string, parent?: EditorToggle) {
    const disabled = parent !== undefined && !preferences[parent]
    return (
      <SettingRow
        label={label}
        disabled={disabled}
        indent={parent !== undefined}
      >
        {({ id, labelId }) => (
          <Switch
            id={id}
            aria-labelledby={labelId}
            checked={preferences[key]}
            disabled={disabled}
            onCheckedChange={() => togglePreference(key)}
          />
        )}
      </SettingRow>
    )
  }

  return (
    <Stack gap={12}>
      <SettingsGroup title="Display">
        {toggle('gutter', 'Code folding')}
        <Stack gap={3}>
          {toggle('lineNumber', 'Show line number')}
          {toggle('relativeNumber', 'Relative number', 'lineNumber')}
        </Stack>
        {toggle('lineWrapping', 'Line wrapping')}
      </SettingsGroup>
      <SettingsGroup title="Editing">
        {toggle('autoCloseTag', 'Auto close tag')}
        <Stack gap={3}>
          {toggle('vimMode', 'Vim')}
          {toggle('vimEnterNewLine', 'Enter creates new line', 'vimMode')}
        </Stack>
      </SettingsGroup>
      <SettingsGroup title="Preview">
        {toggle('disableSplitView', 'Disable split view')}
        {toggle('syncScroll', 'Sync scroll')}
        <Stack gap={3}>
          {toggle('syncCursor', 'Sync scroll on click')}
          {toggle('highlightNodeOnScrollSync', 'Highlight node', 'syncCursor')}
        </Stack>
        {toggle('linkPreview', 'Preview links on hover')}
      </SettingsGroup>
      <SettingsGroup
        title="Side panels"
        action={
          <Button
            variant="outline"
            size="sm"
            disabled={sameSidePanels(sidePanels, defaultSidePanels)}
            onClick={() => onSidePanelsChange(defaultSidePanels)}
          >
            Reset
          </Button>
        }
      >
        <Text variant="description">
          Choose where each section shows beside a Markdown note on a wide
          screen. Sections on the same side stack in this order.
        </Text>
        {sidePanelSections.map((id) => (
          <SettingRow key={id} label={sidePanelSectionLabels[id]}>
            {({ labelId }) => (
              <SegmentedControl
                aria-labelledby={labelId}
                value={sidePanels[id]}
                options={placementOptions}
                onValueChange={(placement) =>
                  onSidePanelsChange(placeSection(sidePanels, id, placement))
                }
              />
            )}
          </SettingRow>
        ))}
      </SettingsGroup>
    </Stack>
  )
}
