import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { BacklinksSection } from '@memomori-app/shade/markdown/components/molecules/backlinks-section'
import type {
  Backlink,
  BacklinkContext,
} from '@memomori-app/shade/markdown/state/domain/backlink'

function backlink(
  path: string,
  context: BacklinkContext | null = null,
  kinds: Backlink['kinds'] = ['link'],
): Backlink {
  return { id: path, path, kinds, context }
}

const weeks = Array.from({ length: 32 }, (_, i) =>
  backlink(`garden/week-${i + 1}.md`),
)

const meta = {
  title: 'Molecules/BacklinksSection',
  component: BacklinksSection,
  args: {
    title: 'Linked from',
    links: [
      backlink('journal.md', {
        before: 'Repotted the fern today, see ',
        link: '[[plants|my plants]]',
        after: ' for the watering plan.',
      }),
      backlink(
        'notes/side-projects.md',
        { before: '', link: '![[plants]]', after: '' },
        ['embed', 'link'],
      ),
      backlink('garden/fern.md'),
    ],
    hasMore: false,
    hrefFor: (path: string) => `#${path}`,
    onOpen: fn(),
  },
} satisfies Meta<typeof BacklinksSection>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const LongPaths: Story = {
  args: {
    links: [
      backlink(
        'projects/2026/a very long directory name that keeps going/notes from the quarterly planning offsite that ran long.md',
        {
          before: '…we agreed to move the launch, and the full list lives in ',
          link: '[[plants]]',
          after:
            ' along with every open question the team raised on the second day of the offsite…',
        },
      ),
    ],
  },
}

export const ManyLinks: Story = { args: { links: weeks.slice(0, 12) } }

const PAGE = 12

export const Paged: Story = {
  render: function Render(args) {
    const [shown, setShown] = useState(PAGE)
    const [loadingMore, setLoadingMore] = useState(false)
    return (
      <BacklinksSection
        {...args}
        links={weeks.slice(0, shown)}
        hasMore={shown < weeks.length}
        loadingMore={loadingMore}
        onLoadMore={() => {
          setLoadingMore(true)
          setTimeout(() => {
            setShown(shown + PAGE)
            setLoadingMore(false)
          }, 800)
        }}
      />
    )
  },
}
