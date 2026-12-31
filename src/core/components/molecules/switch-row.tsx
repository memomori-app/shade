import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { SettingsRow } from '@memomori-app/shade/core/components/molecules/settings-row'

export function SwitchRow({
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
    <SettingsRow label={label} disabled={disabled} indent={indent}>
      {({ id, labelId }) => (
        <Switch
          id={id}
          aria-labelledby={labelId}
          checked={checked}
          disabled={disabled}
          onCheckedChange={onCheckedChange}
        />
      )}
    </SettingsRow>
  )
}
