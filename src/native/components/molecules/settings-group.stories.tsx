import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { Select } from '@memomori-app/shade/native/components/atoms/select'
import { SettingRow } from '@memomori-app/shade/native/components/molecules/setting-row'
import { SettingsGroup } from '@memomori-app/shade/native/components/molecules/settings-group'
import { SwitchRow } from '@memomori-app/shade/native/components/molecules/switch-row'

const meta = {
  title: 'Molecules/SettingsGroup',
  component: SettingsGroup,
  args: { title: 'Reminders', children: null },
  render: function Render(args) {
    const [on, setOn] = useState(true)
    return (
      <SettingsGroup {...args}>
        <SwitchRow label="Watering" checked={on} onCheckedChange={setOn} />
        <SwitchRow
          label="Sound"
          indent
          disabled={!on}
          checked={false}
          onCheckedChange={() => {}}
        />
        <SettingRow label="Repeat">
          <Select
            label="Repeat"
            value="weekly"
            options={[{ value: 'weekly', label: 'Weekly' }]}
            onValueChange={() => {}}
          />
        </SettingRow>
        <SettingRow label="History">
          <Button size="sm" variant="outline">
            Clear
          </Button>
        </SettingRow>
      </SettingsGroup>
    )
  },
} satisfies Meta<typeof SettingsGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
