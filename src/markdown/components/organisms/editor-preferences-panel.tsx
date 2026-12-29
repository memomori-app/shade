import type {
  EditorPreferences,
  EditorToggle,
} from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import { SettingsGroup } from '@memomori-app/shade/core/components/molecules/settings-group'
import { SwitchRow } from '@memomori-app/shade/core/components/molecules/switch-row'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export function EditorPreferencesPanel({
  preferences,
  togglePreference,
}: {
  preferences: EditorPreferences
  togglePreference: (key: EditorToggle) => void
}) {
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
      <SettingsGroup title="Typing">
        {toggle('autoCloseTag', 'Auto close tag')}
        <Stack gap={3}>
          {toggle('vimMode', 'Vim')}
          {toggle('vimEnterNewLine', 'Enter creates new line', 'vimMode')}
        </Stack>
      </SettingsGroup>
      <SettingsGroup title="Source">
        {toggle('lineWrapping', 'Line wrapping')}
        {toggle('gutter', 'Code folding')}
        <Stack gap={3}>
          {toggle('lineNumber', 'Show line number')}
          {toggle('relativeNumber', 'Relative number', 'lineNumber')}
        </Stack>
      </SettingsGroup>
    </Stack>
  )
}
