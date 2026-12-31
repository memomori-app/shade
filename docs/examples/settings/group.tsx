import { useState } from 'react'
import { Select } from '@memomori-app/shade/core/components/atoms/select'
import { SettingsRow } from '@memomori-app/shade/core/components/molecules/settings-row'
import { Section } from '@memomori-app/shade/core/components/molecules/section'
import { SwitchRow } from '@memomori-app/shade/core/components/molecules/switch-row'

const sizes = [
  { value: 'small', label: 'Small' },
  { value: 'large', label: 'Large' },
]

export default function EditorSettings() {
  const [numbers, setNumbers] = useState(true)
  const [size, setSize] = useState('small')

  return (
    <div className="w-full max-w-md">
      <Section title="Editor">
        <SwitchRow
          label="Line numbers"
          checked={numbers}
          onCheckedChange={setNumbers}
        />
        <SettingsRow label="Text size">
          {({ id, labelId }) => (
            <Select
              id={id}
              aria-labelledby={labelId}
              value={size}
              options={sizes}
              onValueChange={setSize}
            />
          )}
        </SettingsRow>
      </Section>
    </div>
  )
}
