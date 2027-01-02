import { memo, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { Globe } from 'lucide-react'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { useShallowMemo } from '@memomori-app/shade/core/hooks/use-shallow-memo'
import { getBaseName } from '@memomori-app/shade/core/utils/path'
import { newTabProps } from '@memomori-app/shade/core/utils/new-tab'
import { routerLinkClick } from '@memomori-app/shade/core/utils/router-link'
import type {
  Box,
  CanvasCard,
  CanvasFile,
  CanvasGroup,
} from '@memomori-app/shade/file/lib/canvas/canvas'
import type { DrawnEdge } from '@memomori-app/shade/file/lib/canvas/edge-path'

export type CanvasContent = {
  renderText: (text: string) => ReactNode
  renderFile: (file: { file: string; subpath: string }) => ReactNode
  fileHref?: (file: string, subpath: string) => string | undefined
  onOpenFile?: (file: string, subpath: string) => void
}

export type CardDetail = 'box' | 'plain' | 'full'

export const READABLE_SCALE = 0.3
const PLAIN_TEXT_LENGTH = 2000

const place = ({ x, y, width, height }: Box) => ({
  transform: `translate(${x}px, ${y}px)`,
  width,
  height,
})

const tinted = (color: string | undefined, strength: number) =>
  color && {
    borderColor: color,
    backgroundColor: `color-mix(in srgb, ${color} ${strength}%, var(--theme-surface))`,
  }

export const CanvasGroups = memo(function CanvasGroups({
  groups,
  renderFile,
}: {
  groups: readonly CanvasGroup[]
  renderFile: CanvasContent['renderFile']
}) {
  return groups.map((group) => (
    <div
      key={group.id}
      data-canvas-background={
        group.background && (group.contained ? 'contain' : 'cover')
      }
      className="absolute top-0 left-0 overflow-hidden rounded-xl border-2 border-line-strong bg-surface-subtle"
      style={{ ...place(group), ...tinted(group.color, 6) }}
    >
      {group.background && renderFile({ file: group.background, subpath: '' })}
    </div>
  ))
})

export const CanvasEdges = memo(function CanvasEdges({
  edges,
}: {
  edges: readonly DrawnEdge[]
}) {
  return (
    <>
      <svg
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 size-px overflow-visible text-faint"
      >
        {edges.map(({ id, line, arrows, color }) => (
          <g key={id} style={{ color }}>
            <path d={line} fill="none" stroke="currentColor" strokeWidth={3} />
            {arrows.map((arrow) => (
              <path
                key={arrow}
                d={arrow}
                fill="currentColor"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            ))}
          </g>
        ))}
      </svg>
      {edges.map(
        ({ id, label, middle }) =>
          label && (
            <div
              key={id}
              className="absolute top-0 left-0 w-max max-w-60 rounded bg-surface px-1.5 py-0.5 text-center text-sm text-secondary wrap-anywhere"
              style={{
                transform: `translate(${middle.x}px, ${middle.y}px) translate(-50%, -50%)`,
              }}
            >
              {label}
            </div>
          ),
      )}
    </>
  )
})

export const CanvasCardBox = memo(function CanvasCardBox({
  card,
  detail,
  active = false,
  renderText,
  renderFile,
}: {
  card: CanvasCard
  detail: CardDetail
  active?: boolean
} & Pick<CanvasContent, 'renderText' | 'renderFile'>) {
  const shownCard = useShallowMemo(card)
  return (
    <div
      data-canvas-card={card.id}
      data-active={active || undefined}
      className={clsx(
        'canvas-card absolute top-0 left-0 overflow-hidden rounded-lg border-2 border-line-strong bg-surface text-foreground',
        active ? 'outline-2 outline-selected' : 'select-none',
      )}
      style={{ ...place(card), ...tinted(card.color, 10) }}
    >
      <div
        className={clsx(
          'flex size-full flex-col contain-strict',
          active ? 'overflow-auto overscroll-contain' : 'overflow-hidden',
        )}
      >
        <CardBody
          card={shownCard}
          detail={detail}
          renderText={renderText}
          renderFile={renderFile}
        />
      </div>
    </div>
  )
})

const CardBody = memo(function CardBody({
  card,
  detail,
  renderText,
  renderFile,
}: {
  card: CanvasCard
  detail: CardDetail
} & Pick<CanvasContent, 'renderText' | 'renderFile'>) {
  if (detail === 'box') return null
  if (card.type === 'link') return <LinkCard url={card.url} />
  if (detail === 'plain')
    return card.type === 'text' ? (
      <div className="px-4 py-3 whitespace-pre-wrap wrap-anywhere">
        {card.text.slice(0, PLAIN_TEXT_LENGTH)}
      </div>
    ) : (
      <div className="m-auto p-4 text-center text-2xl text-muted wrap-anywhere">
        {getBaseName(card.file)}
      </div>
    )
  return card.type === 'text'
    ? renderText(card.text)
    : renderFile({ file: card.file, subpath: card.subpath })
})

function webAddress(url: string): URL | null {
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) return null
  return new URL(url)
}

function LinkCard({ url }: { url: string }) {
  const address = webAddress(url)
  const body = (
    <>
      <Globe size={20} className="shrink-0 text-muted" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-medium">
          {address ? address.hostname.replace(/^www\./, '') : url}
        </span>
        {address && (
          <span className="line-clamp-3 text-sm text-muted wrap-anywhere">
            {url}
          </span>
        )}
      </span>
    </>
  )
  const layout = 'flex min-h-0 flex-1 items-center gap-3 px-4'
  return address ? (
    <a
      href={address.href}
      {...newTabProps}
      className={`${layout} no-underline! hover:bg-surface-hover`}
    >
      {body}
    </a>
  ) : (
    <div className={layout}>{body}</div>
  )
}

export const CanvasLabels = memo(function CanvasLabels({
  groups,
  cards,
  fileNames,
  fileHref,
  onOpenFile,
}: {
  groups: readonly CanvasGroup[]
  cards: readonly CanvasCard[]
  fileNames: boolean
} & Pick<CanvasContent, 'fileHref' | 'onOpenFile'>) {
  return (
    <>
      {groups.map(
        (group) =>
          group.label && (
            <Label key={group.id} box={group}>
              <Text as="span" variant="heading" truncate>
                {group.label}
              </Text>
            </Label>
          ),
      )}
      {cards.map(
        (card) =>
          fileNames &&
          card.type === 'file' && (
            <Label key={card.id} box={card}>
              <FileName
                card={card}
                fileHref={fileHref}
                onOpenFile={onOpenFile}
              />
            </Label>
          ),
      )}
    </>
  )
})

function FileName({
  card: { file, subpath },
  fileHref,
  onOpenFile,
}: { card: CanvasFile } & Pick<CanvasContent, 'fileHref' | 'onOpenFile'>) {
  const href = fileHref?.(file, subpath)
  const name = `${getBaseName(file).replace(/\.md$/i, '')}${subpath.replace(/^#/, ' › ')}`
  const label = (
    <Text as="span" variant="description" truncate>
      {name}
    </Text>
  )
  return href ? (
    <a
      href={href}
      title={file}
      className="min-w-0 hover:underline"
      onClick={onOpenFile && routerLinkClick(() => onOpenFile(file, subpath))}
    >
      {label}
    </a>
  ) : (
    label
  )
}

function Label({ box, children }: { box: Box; children: ReactNode }) {
  return (
    <div
      className="absolute top-0 left-0 flex origin-bottom-left pb-1"
      style={{
        transform: `translate(${box.x}px, ${box.y}px) translateY(-100%) scale(calc(1 / min(1, var(--canvas-scale, 1))))`,
        maxWidth: `calc(${box.width}px * min(1, var(--canvas-scale, 1)))`,
      }}
    >
      {children}
    </div>
  )
}
