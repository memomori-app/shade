import { useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'
import { sidePanelSectionLabels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import { FRONTMATTER_TAG_KEYS, foldTag } from '@memomori-app/charon/tags'
import {
  parseMetadata,
  type MetadataField,
  type MetadataValue,
} from '@memomori-app/shade/markdown/lib/metadata'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

function formatKey(key: string): string {
  return key.replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

const CHIP_CLASS = 'rounded bg-surface-hover px-1.5 py-0.5 text-xs text-subdued'

type OpenTag = (tag: string) => void
type PropertyValue = string | boolean

export type PropertySearch = {
  query: (key: string, value?: PropertyValue) => string
  open: (query: string) => void
}

const LINK_CLASS =
  'cursor-pointer border-none bg-transparent p-0 text-left font-[inherit] text-inherit transition-colors hover:text-foreground'

function Searchable({
  property,
  value,
  search,
  className,
  title,
  children,
}: {
  property: string
  value?: PropertyValue
  search?: PropertySearch
  className?: string
  title?: string
  children: React.ReactNode
}) {
  if (!search)
    return (
      <span title={title} className={className}>
        {children}
      </span>
    )
  const query = search.query(property, value)
  return (
    <button
      type="button"
      onClick={() => search.open(query)}
      title={`Search ${query.trim()}`}
      className={`${LINK_CLASS} ${className ?? ''}`}
    >
      {children}
    </button>
  )
}

function Tag({ text, onOpenTag }: { text: string; onOpenTag?: OpenTag }) {
  const tag = onOpenTag ? foldTag(text) : null
  if (!tag || !onOpenTag) return <span className={CHIP_CLASS}>{text}</span>
  return (
    <button
      type="button"
      onClick={() => onOpenTag(tag)}
      title={`Search #${tag}`}
      className={`${CHIP_CLASS} cursor-pointer border-none font-[inherit] transition-colors hover:text-foreground`}
    >
      {text}
    </button>
  )
}

function Value({
  value,
  path,
  onOpenTag,
  search,
}: {
  value: MetadataValue
  path: string
  onOpenTag?: OpenTag
  search?: PropertySearch
}) {
  switch (value.kind) {
    case 'text':
      if (onOpenTag && foldTag(value.text))
        return (
          <Flex gap={1} wrap>
            <Tag text={value.text} onOpenTag={onOpenTag} />
          </Flex>
        )
      return (
        <Searchable
          property={path}
          value={value.text}
          search={search}
          className="whitespace-pre-wrap break-words"
        >
          {value.text}
        </Searchable>
      )
    case 'number':
      return (
        <Searchable
          property={path}
          value={value.text}
          search={search}
          className="tabular-nums"
        >
          {value.text}
        </Searchable>
      )
    case 'flag':
      return (
        <Searchable property={path} value={value.value} search={search}>
          {value.value ? 'Yes' : 'No'}
        </Searchable>
      )
    case 'date':
      return (
        <Searchable
          property={path}
          value={value.source.slice(0, 10)}
          search={search}
          title={value.source}
        >
          {value.text}
        </Searchable>
      )
    case 'link':
      return (
        <a
          href={value.href}
          target="_blank"
          rel="noopener noreferrer"
          title={value.href}
          className="flex min-w-0 items-center gap-1 text-secondary hover:text-foreground"
        >
          <span className="truncate">{value.label}</span>
          <ExternalLink aria-hidden className="size-3 shrink-0" />
        </a>
      )
    case 'tags':
      return (
        <Flex gap={1} wrap>
          {value.tags.map((tag) =>
            onOpenTag || !search ? (
              <Tag key={tag} text={tag} onOpenTag={onOpenTag} />
            ) : (
              <Searchable
                key={tag}
                property={path}
                value={tag}
                search={search}
                className={CHIP_CLASS}
              >
                {tag}
              </Searchable>
            ),
          )}
        </Flex>
      )
    case 'items':
      return (
        <Stack gap={1.5}>
          {value.items.map((item, index) => (
            <div key={index} className="min-w-0">
              <Value value={item} path={path} search={search} />
            </div>
          ))}
        </Stack>
      )
    case 'fields':
      return (
        <div className="border-l border-line pl-2.5">
          <FieldList fields={value.fields} prefix={path} search={search} />
        </div>
      )
    case 'raw':
      return (
        <span className="break-words font-mono text-xs text-muted">
          {value.text}
        </span>
      )
  }
}

function Field({
  field,
  prefix,
  onOpenTag,
  search,
}: {
  field: MetadataField
  prefix: string
  onOpenTag?: OpenTag
  search?: PropertySearch
}) {
  const path = prefix ? `${prefix}.${field.key}` : field.key
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-[11px] uppercase tracking-wide text-faint">
        <Searchable
          property={path}
          search={search}
          className="uppercase tracking-wide"
        >
          {formatKey(field.key)}
        </Searchable>
      </dt>
      <dd className="m-0 min-w-0 text-sm text-foreground-soft">
        <Value
          value={field.value}
          path={path}
          search={search}
          onOpenTag={
            !prefix && FRONTMATTER_TAG_KEYS.includes(field.key)
              ? onOpenTag
              : undefined
          }
        />
      </dd>
    </div>
  )
}

function FieldList({
  fields,
  prefix = '',
  onOpenTag,
  search,
}: {
  fields: readonly MetadataField[]
  prefix?: string
  onOpenTag?: OpenTag
  search?: PropertySearch
}) {
  return (
    <dl className="m-0 flex flex-col gap-4">
      {fields.map((field) => (
        <Field
          key={field.key}
          field={field}
          prefix={prefix}
          onOpenTag={onOpenTag}
          search={search}
        />
      ))}
    </dl>
  )
}

export function MetadataSection({
  metadata,
  onOpenTag,
  search,
}: {
  metadata: string
  onOpenTag?: OpenTag
  search?: PropertySearch
}) {
  const fields = useMemo(() => parseMetadata(metadata), [metadata])

  if (metadata.trim() === '') return null
  if (fields?.length === 0) return null

  return (
    <SidePanelSection title={sidePanelSectionLabels.metadata}>
      {fields === null ? (
        <pre className="m-0 whitespace-pre-wrap break-words px-3 font-mono text-xs leading-relaxed text-secondary">
          {metadata}
        </pre>
      ) : (
        <div className="px-3 pt-2">
          <FieldList fields={fields} onOpenTag={onOpenTag} search={search} />
        </div>
      )}
    </SidePanelSection>
  )
}
