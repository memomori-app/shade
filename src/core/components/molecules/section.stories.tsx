import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { SettingsRow } from '@memomori-app/shade/core/components/molecules/settings-row'
import { Section } from '@memomori-app/shade/core/components/molecules/section'

function SwitchRow({ label }: { label: string }) {
  const [checked, setChecked] = useState(false)
  return (
    <SettingsRow label={label}>
      {({ id, labelId }) => (
        <Switch
          id={id}
          aria-labelledby={labelId}
          checked={checked}
          onCheckedChange={setChecked}
        />
      )}
    </SettingsRow>
  )
}

const meta = {
  title: 'Molecules/Section',
  component: Section,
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
} satisfies Meta<typeof Section>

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
