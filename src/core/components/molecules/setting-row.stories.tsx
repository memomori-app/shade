import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { SegmentedControl } from '@memomori-app/shade/core/components/atoms/segmented-control'
import { Select } from '@memomori-app/shade/core/components/atoms/select'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { SettingRow } from '@memomori-app/shade/core/components/molecules/setting-row'

const options = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'off', label: 'Off' },
]

const meta = {
  title: 'Molecules/SettingRow',
  component: SettingRow,
  args: { label: 'Show gutter', children: () => null },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [checked, setChecked] = useState(true)
    return (
      <SettingRow {...args}>
        {({ id, labelId }) => (
          <Switch
            id={id}
            aria-labelledby={labelId}
            checked={checked}
            disabled={args.disabled}
            onCheckedChange={setChecked}
          />
        )}
      </SettingRow>
    )
  },
} satisfies Meta<typeof SettingRow>

export default meta
type Story = StoryObj<typeof meta>

export const WithSwitch: Story = {}

export const Indented: Story = { args: { indent: true } }

export const Disabled: Story = { args: { disabled: true } }

export const WithChoices: Story = {
  args: { label: 'A label long enough to wrap beside the choices' },
  render: function Render(args) {
    const [side, setSide] = useState('right')
    return (
      <SettingRow {...args}>
        {({ labelId }) => (
          <SegmentedControl
            aria-labelledby={labelId}
            value={side}
            options={options}
            onValueChange={setSide}
          />
        )}
      </SettingRow>
    )
  },
}

export const WithSelect: Story = {
  args: { label: 'Side' },
  render: function Render(args) {
    const [side, setSide] = useState('left')
    return (
      <SettingRow {...args}>
        {({ id, labelId }) => (
          <Select
            id={id}
            aria-labelledby={labelId}
            value={side}
            options={options}
            onValueChange={setSide}
          />
        )}
      </SettingRow>
    )
  },
}
