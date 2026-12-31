import { CopyableLink } from '@memomori-app/shade/core/components/molecules/copyable-link'

export default function SharedLink() {
  return (
    <div className="w-full max-w-sm">
      <CopyableLink url="https://example.com/garden/ferns" />
    </div>
  )
}
