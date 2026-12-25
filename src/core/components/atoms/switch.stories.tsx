import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { Switch } from '@memomori-app/shade/core/components/atoms/switch'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const meta = {
  title: 'Atoms/Switch',
  component: Switch,
  args: { checked: false, onCheckedChange: fn(), 'aria-label': 'Vim mode' },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <Switch
        {...args}
        onCheckedChange={(checked) => {
          args.onCheckedChange(checked)
          updateArgs({ checked })
        }}
      />
    )
  },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {}
export const On: Story = { args: { checked: true } }
export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <Flex gap={3}>
      <Switch {...args} checked={false} />
      <Switch {...args} checked />
    </Flex>
  ),
}
