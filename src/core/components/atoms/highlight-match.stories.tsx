import type { Meta, StoryObj } from '@storybook/react-vite'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'

function HighlightMatch({
  text,
  query,
}: {
  text: string
  query: string | string[]
}) {
  return (
    <span className="text-sm text-secondary">
      {highlightMatch(text, query)}
    </span>
  )
}

const meta = {
  title: 'Atoms/HighlightMatch',
  component: HighlightMatch,
  args: {
    text: 'The quarterly roadmap for the editor',
    query: 'roadmap',
  },
} satisfies Meta<typeof HighlightMatch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const FuzzyMatch: Story = { args: { query: 'quartrly editr' } }
export const EveryWord: Story = { args: { query: ['the', 'editor'] } }
export const NoMatch: Story = { args: { query: 'invoice' } }
