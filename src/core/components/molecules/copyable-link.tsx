import { MiddleTruncate } from '@memomori-app/shade/core/components/atoms/middle-truncate'
import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'
import { newTabProps } from '@memomori-app/shade/core/utils/new-tab'

export function CopyableLink({ url }: { url: string }) {
  return (
    <div className="flex min-w-0 items-center gap-1">
      <a
        href={url}
        {...newTabProps}
        className="flex min-w-0 font-mono text-sm text-muted hover:text-foreground hover:underline"
      >
        <MiddleTruncate text={url.replace(/^https?:\/\//, '')} tail={12} />
      </a>
      <CopyButton text={url} label="Copy link" size="sm" tone="muted" />
    </div>
  )
}
