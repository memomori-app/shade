import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { fn } from 'storybook/test'
import { TocSection } from '@memomori-app/shade/markdown/components/molecules/toc-section'
import { extractToc } from '@memomori-app/charon/toc'

const content = `# Balcony garden

## Watering

### Ferns

### Basil in the south window, which dries out faster than the rest

## Soil

## Light
`

const meta = {
  title: 'Molecules/TocSection',
  component: TocSection,
  args: {
    title: 'On this page',
    entries: extractToc(content),
    activeIndex: 0,
    onNavigate: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<typeof args>()
    return (
      <TocSection
        {...args}
        onNavigate={(entry, index) => {
          args.onNavigate(entry, index)
          updateArgs({ activeIndex: index })
        }}
      />
    )
  },
} satisfies Meta<typeof TocSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ActiveDeepInPage: Story = { args: { activeIndex: 2 } }

export const SingleHeading: Story = {
  args: { entries: extractToc('# Meeting notes\n') },
}
