import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { Select } from '@memomori-app/shade/core/components/atoms/select'

const meta = {
  title: 'Atoms/Select',
  component: Select<string>,
  args: {
    'aria-label': 'Theme',
    value: 'system',
    options: [
      { value: 'system', label: 'System' },
      { value: 'light', label: 'Light' },
      { value: 'dark', label: 'Dark' },
    ],
    onValueChange: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <Select
        {...args}
        onValueChange={(value) => {
          args.onValueChange(value)
          updateArgs({ value })
        }}
      />
    )
  },
} satisfies Meta<typeof Select<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Placeholder: Story = {
  args: { value: null, placeholder: 'Choose a theme' },
}
export const AsLink: Story = { args: { link: 'Change theme' } }
export const Fonts: Story = {
  args: {
    'aria-label': 'Font',
    value: 'serif',
    options: [
      { value: 'sans', label: 'Sans', fontFamily: 'sans-serif' },
      { value: 'serif', label: 'Serif', fontFamily: 'serif' },
      { value: 'mono', label: 'Mono', fontFamily: 'monospace' },
    ],
  },
}
export const LongLabel: Story = {
  decorators: [
    (Story) => (
      <div className="w-48">
        <Story />
      </div>
    ),
  ],
  args: {
    value: 'long',
    options: [{ value: 'long', label: 'A label that runs past the control' }],
    width: 'fill',
  },
}
export const ManyOptions: Story = {
  args: {
    'aria-label': 'Day',
    value: '180',
    options: Array.from({ length: 365 }, (_, day) => ({
      value: String(day + 1),
      label: `Day ${day + 1}`,
    })),
  },
}
export const Disabled: Story = { args: { disabled: true } }
