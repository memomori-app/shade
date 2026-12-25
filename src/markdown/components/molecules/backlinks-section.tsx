import { Text } from '@memomori-app/shade/core/components/atoms/text'
import {
  SidePanelMore,
  SidePanelRow,
} from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { sidePanelSectionLabels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import type {
  Backlink,
  BacklinkKind,
} from '@memomori-app/shade/markdown/state/domain/types'
import { readableSnippet } from '@memomori-app/shade/markdown/utils/readable-snippet'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'
import {
  getLinkDisplayName,
  parentDirectoryPath,
  shortDirectory,
} from '@memomori-app/shade/core/utils/path'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const KIND_LABELS: Partial<Record<BacklinkKind, string>> = {
  embed: 'Embed',
  image: 'Image',
}

export function BacklinksSection({
  links,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  hrefFor,
  onOpen,
}: {
  links: readonly Backlink[]
  hasMore?: boolean
  loadingMore?: boolean
  onLoadMore?: () => void
  hrefFor: (path: string) => string
  onOpen: (path: string) => void
}) {
  if (links.length === 0) return null

  const count = hasMore ? `${links.length}+` : String(links.length)

  return (
    <SidePanelSection title={sidePanelSectionLabels.backlinks} count={count}>
      <Stack gap={0.5}>
        {links.map((link) => (
          <BacklinkRow
            key={link.id}
            link={link}
            href={hrefFor(link.path)}
            onOpen={onOpen}
          />
        ))}
        {hasMore && onLoadMore && (
          <SidePanelMore
            disabled={loadingMore}
            aria-busy={loadingMore}
            onClick={onLoadMore}
          >
            Load more
            {loadingMore && <Spinner size={12} aria-hidden />}
          </SidePanelMore>
        )}
      </Stack>
    </SidePanelSection>
  )
}

function BacklinkRow({
  link,
  href,
  onOpen,
}: {
  link: Backlink
  href: string
  onOpen: (path: string) => void
}) {
  const directory = parentDirectoryPath(link.path)
  const kinds = link.kinds.flatMap((kind) => KIND_LABELS[kind] ?? [])

  return (
    <SidePanelRow
      dense
      href={href}
      title={link.path}
      onClick={routerLinkClick(() => onOpen(link.path))}
    >
      <Stack as="span" gap={0.5}>
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">
            {getLinkDisplayName(link.path)}
          </span>
          {kinds.length > 0 && (
            <span className="shrink-0 text-xs text-muted">
              {kinds.join(' · ')}
            </span>
          )}
        </span>
        {directory && (
          <Text as="span" variant="caption" truncate>
            {shortDirectory(directory)}
          </Text>
        )}
        {link.context && (
          <span className="line-clamp-2 text-xs break-words">
            {readableSnippet(link.context.before)}
            <span className="font-medium text-foreground">
              {readableSnippet(link.context.link)}
            </span>
            {readableSnippet(link.context.after)}
          </span>
        )}
      </Stack>
    </SidePanelRow>
  )
}
