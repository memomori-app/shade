import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { Checkbox } from '@memomori-app/shade/core/components/atoms/checkbox'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const meta = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
  args: { checked: false, label: 'Show hidden files', onCheckedChange: fn() },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <Checkbox
        {...args}
        onCheckedChange={(checked) => {
          args.onCheckedChange(checked)
          updateArgs({ checked, indeterminate: false })
        }}
      />
    )
  },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Checked: Story = { args: { checked: true } }
export const Indeterminate: Story = { args: { indeterminate: true } }
export const Disabled: Story = { args: { checked: true, disabled: true } }
export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': 'Select notes.md' },
}

const files = ['fern.md', 'plants.md', 'seeds.md']

export const SelectAll: Story = {
  render: function Render() {
    const [selected, setSelected] = useState(['plants.md'])
    return (
      <Stack gap={2}>
        <Checkbox
          label={`${selected.length} of ${files.length} selected`}
          checked={selected.length === files.length}
          indeterminate={selected.length > 0 && selected.length < files.length}
          onCheckedChange={(checked) => setSelected(checked ? files : [])}
        />
        {files.map((file) => (
          <div key={file} className="pl-6">
            <Checkbox
              label={file}
              checked={selected.includes(file)}
              onCheckedChange={(checked) =>
                setSelected(
                  checked
                    ? [...selected, file]
                    : selected.filter((other) => other !== file),
                )
              }
            />
          </div>
        ))}
      </Stack>
    )
  },
}
