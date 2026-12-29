import {
  sidePanelSections,
  type SidePanels,
} from '@memomori-app/shade/markdown/state/domain/types'
import type { EditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import { sidePanelSectionLabels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import { SettingsGroup } from '@memomori-app/shade/core/components/molecules/settings-group'
import { SwitchRow } from '@memomori-app/shade/core/components/molecules/switch-row'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export function NotePreferencesPanel({
  preferences,
  togglePreference,
  onSidePanelsChange,
}: {
  preferences: Pick<EditorPreferences, 'toolbar' | 'linkPreview' | 'sidePanels'>
  togglePreference: (key: 'toolbar' | 'linkPreview') => void
  onSidePanelsChange: (sidePanels: SidePanels) => void
}) {
  const { toolbar, linkPreview, sidePanels } = preferences

  return (
    <Stack gap={12}>
      <SettingsGroup title="Notes">
        <SwitchRow
          label="Toolbar in Live view"
          checked={toolbar}
          onCheckedChange={() => togglePreference('toolbar')}
        />
        <SwitchRow
          label="Preview links on hover"
          checked={linkPreview}
          onCheckedChange={() => togglePreference('linkPreview')}
        />
      </SettingsGroup>
      <SettingsGroup title="Side panels">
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
