import { MiddleTruncate } from '@memomori-app/shade/core/components/atoms/middle-truncate'

export default function LongName() {
  return (
    <div className="flex w-60 text-sm">
      <MiddleTruncate text="a very long name for a note about ferns.md" />
    </div>
  )
}
