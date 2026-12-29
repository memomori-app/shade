import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { SettingRow } from '@memomori-app/shade/core/components/molecules/setting-row'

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
