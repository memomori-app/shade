import { MetadataSection } from '@memomori-app/shade/markdown/components/molecules/metadata-section'

const metadata = `date: 2026-03-27
tags: [garden, ferns]
source: https://example.com/ferns
status: draft`

export default function Metadata() {
  return (
    <div className="w-72">
      <MetadataSection title="Metadata" metadata={metadata} />
    </div>
  )
}
