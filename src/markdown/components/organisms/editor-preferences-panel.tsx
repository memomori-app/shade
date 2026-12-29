import {
  sidePanelSections,
  type SidePanels,
} from '@memomori-app/shade/markdown/state/domain/types'
import type {
  EditorPreferences,
  EditorToggle,
} from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import { sidePanelSectionLabels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { SettingRow } from '@memomori-app/shade/core/components/molecules/setting-row'
import { SettingsGroup } from '@memomori-app/shade/core/components/molecules/settings-group'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

type EditorPreferencesProps = {
  preferences: EditorPreferences
  togglePreference: (key: EditorToggle) => void
  onSidePanelsChange: (sidePanels: SidePanels) => void
}

function SwitchRow({
  label,
  checked,
  disabled = false,
  indent = false,
  onCheckedChange,
}: {
  label: string
  checked: boolean
  disabled?: boolean
  indent?: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <SettingRow label={label} disabled={disabled} indent={indent}>
      {({ id, labelId }) => (
        <Switch
          id={id}
          aria-labelledby={labelId}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onCheckedChange}
        />
      )}
    </SettingRow>
  )
}

export function EditorPreferencesPanel({
  preferences,
  togglePreference,
  onSidePanelsChange,
}: EditorPreferencesProps) {
  const sidePanels = preferences.sidePanels

  function toggle(key: EditorToggle, label: string, parent?: EditorToggle) {
    return (
      <SwitchRow
        label={label}
        checked={preferences[key]}
        disabled={parent !== undefined && !preferences[parent]}
        indent={parent !== undefined}
        onCheckedChange={() => togglePreference(key)}
      />
    )
  }

  return (
    <Stack gap={12}>
      <SettingsGroup title="Writing">
        {toggle('toolbar', 'Toolbar in Live view')}
        {toggle('linkPreview', 'Preview links on hover')}
        {toggle('autoCloseTag', 'Auto close tag')}
        <Stack gap={3}>
          {toggle('vimMode', 'Vim')}
          {toggle('vimEnterNewLine', 'Enter creates new line', 'vimMode')}
        </Stack>
      </SettingsGroup>
      <SettingsGroup title="Source view and code files">
        {toggle('lineWrapping', 'Line wrapping')}
        {toggle('gutter', 'Code folding')}
        <Stack gap={3}>
          {toggle('lineNumber', 'Show line number')}
          {toggle('relativeNumber', 'Relative number', 'lineNumber')}
        </Stack>
      </SettingsGroup>
      <SettingsGroup title="Side panels">
        <Text variant="description">
          Choose what shows beside a Markdown note on a wide screen.
        </Text>
        {sidePanelSections.map((id) => (
          <SwitchRow
            key={id}
            label={sidePanelSectionLabels[id]}
            checked={sidePanels[id]}
            onCheckedChange={(shown) =>
              onSidePanelsChange({ ...sidePanels, [id]: shown })
            }
          />
        ))}
      </SettingsGroup>
    </Stack>
  )
}
