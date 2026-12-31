import { MetadataSection } from '@memomori-app/shade/markdown/components/molecules/metadata-section'

export default function BrokenMetadata() {
  return (
    <div className="w-72">
      <MetadataSection
        title="Metadata"
        metadata={'title: Ferns: spring\nstatus: draft'}
      />
    </div>
  )
}
