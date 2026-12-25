import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { StatusTag } from '@memomori-app/shade/core/components/atoms/status-tag'
import { FileMatchRow } from '@memomori-app/shade/core/components/molecules/file-match-row'

const meta = {
  title: 'Molecules/FileMatchRow',
  component: FileMatchRow,
  args: {
    path: 'garden/watering.md',
    query: 'water',
    active: false,
    onActivate: fn(),
    onOpen: fn(),
    matches: [
      { lineNumber: 3, line: 'water the ferns' },
      { lineNumber: 18, line: 'less water once the nights turn cold' },
    ],
  },
  argTypes: {
    icon: { control: false },
    tag: { control: false },
    details: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="max-w-2xl">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <FileMatchRow
        {...args}
        onActivate={() => {
          args.onActivate()
          updateArgs({ active: true })
        }}
      />
    )
  },
} satisfies Meta<typeof FileMatchRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Active: Story = { args: { active: true } }
export const NameOnly: Story = { args: { matches: [] } }
export const WithTag: Story = { args: { tag: <StatusTag>Draft</StatusTag> } }
export const LongText: Story = {
  args: {
    path: 'garden/a folder with a long name/a note about water whose own name does not fit on one line.md',
    matches: [
      {
        lineNumber: 1204,
        line: 'water every other day, unless it rained, in which case wait until the top of the soil is dry again',
      },
    ],
  },
}
