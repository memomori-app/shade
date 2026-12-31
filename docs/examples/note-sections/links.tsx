import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { BacklinksSection } from '@memomori-app/shade/markdown/components/molecules/backlinks-section'
import { ExternalLinksSection } from '@memomori-app/shade/markdown/components/molecules/external-links-section'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'
import type { Backlink } from '@memomori-app/shade/markdown/state/domain/backlink'

const backlinks: Backlink[] = [
  {
    id: '1',
    path: 'journal.md',
    kinds: ['link'],
    context: {
      before: 'Repotted the fern today, see ',
      link: '[[plants]]',
      after: ' for the plan.',
    },
  },
]

export default function Links() {
  const { toast } = useToast()

  return (
    <div className="w-72">
      <Stack gap={8}>
        <BacklinksSection
          title="Linked from"
          links={backlinks}
          hrefFor={(path) => `#${path}`}
          onOpen={(path) => toast(`Open ${path}`)}
        />
        <ExternalLinksSection
          title="Links"
          links={[{ href: 'https://example.com/ferns', label: 'Ferns' }]}
        />
      </Stack>
    </div>
  )
}
