import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { SiblingNotesSection } from '@memomori-app/shade/markdown/components/molecules/sibling-notes-section'

const meta = {
  title: 'Molecules/SiblingNotesSection',
  component: SiblingNotesSection,
  args: {
    title: 'Also here',
    paths: [
      'garden/fern.md',
      'garden/plants.md',
      'garden/a very long note title about the watering plan for summer.md',
      'garden/seeds.md',
    ],
    activePath: 'garden/plants.md',
    hrefFor: (path: string) => `#${path}`,
    onOpen: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <SiblingNotesSection
        {...args}
        onOpen={(path) => {
          args.onOpen(path)
          updateArgs({ activePath: path })
        }}
      />
    )
  },
} satisfies Meta<typeof SiblingNotesSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LongFolder: Story = {
  args: {
    paths: Array.from({ length: 40 }, (_, i) => `garden/week-${i + 1}.md`),
    activePath: 'garden/week-30.md',
  },
}
