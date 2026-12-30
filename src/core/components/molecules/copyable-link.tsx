import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'

const TAIL_CHARS = 12

function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '')
}

export function CopyableLink({ url }: { url: string }) {
  const text = displayUrl(url)
  const split = Math.max(0, text.length - TAIL_CHARS)

  return (
    <div className="flex min-w-0 items-center gap-1">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={text}
        className="flex min-w-0 font-mono text-sm text-muted hover:text-foreground hover:underline"
      >
        <span className="truncate">{text.slice(0, split)}</span>
        <span className="shrink-0">{text.slice(split)}</span>
      </a>
      <CopyButton text={url} label="Copy link" size="sm" tone="muted" />
    </div>
  )
}
