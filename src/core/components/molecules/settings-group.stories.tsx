import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { SettingRow } from '@memomori-app/shade/core/components/molecules/setting-row'
import { SettingsGroup } from '@memomori-app/shade/core/components/molecules/settings-group'

function SwitchRow({ label }: { label: string }) {
  const [checked, setChecked] = useState(false)
  return (
    <SettingRow label={label}>
      {({ id, labelId }) => (
        <Switch
          id={id}
          aria-labelledby={labelId}
          checked={checked}
          onCheckedChange={setChecked}
        />
      )}
    </SettingRow>
  )
}

const meta = {
  title: 'Molecules/SettingsGroup',
  component: SettingsGroup,
  args: {
    title: 'Editing',
    children: (
      <>
        <SwitchRow label="Vim" />
        <SwitchRow label="Line wrapping" />
        <SwitchRow label="Auto close tag" />
      </>
    ),
  },
  argTypes: { children: { control: false }, action: { control: false } },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SettingsGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithAction: Story = {
  args: {
    action: (
      <Button variant="outline" size="sm">
        Reset
      </Button>
    ),
  },
}
