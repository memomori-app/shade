import { Select } from '@memomori-app/shade/core/components/atoms/select'
import { SettingRow } from '@memomori-app/shade/core/components/molecules/setting-row'
import {
  fontOptions,
  type UiFont,
} from '@memomori-app/shade/core/state/domain/font-options'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export function AppearancePanel<Id extends string>({
  themes,
  theme,
  onThemeChange,
  font,
  onFontChange,
}: {
  themes: readonly { id: Id; label: string }[]
  theme: 'system' | Id
  onThemeChange: (theme: 'system' | Id) => void
  font: UiFont
  onFontChange: (font: UiFont) => void
}) {
  const themeOptions: { value: 'system' | Id; label: string }[] = [
    { value: 'system', label: 'System' },
    ...themes.map(({ id, label }) => ({ value: id, label })),
  ]

  return (
    <Stack gap={4}>
      <SettingRow label="Theme">
        {({ id, labelId }) => (
          <Select
            id={id}
            aria-labelledby={labelId}
            value={theme}
            options={themeOptions}
            onValueChange={onThemeChange}
          />
        )}
      </SettingRow>
      <SettingRow label="Font">
        {({ id, labelId }) => (
          <Select
            id={id}
            aria-labelledby={labelId}
            value={font}
            options={fontOptions}
            onValueChange={onFontChange}
          />
        )}
      </SettingRow>
    </Stack>
  )
}
