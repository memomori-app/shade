import { useState } from 'react'
import { extractToc } from '@memomori-app/charon/toc'
import { TocSection } from '@memomori-app/shade/markdown/components/molecules/toc-section'

const entries = extractToc(`# Balcony garden

## Watering

### Ferns

## Soil
`)

export default function Headings() {
  const [active, setActive] = useState(0)

  return (
    <div className="w-64">
      <TocSection
        title="On this page"
        entries={entries}
        activeIndex={active}
        onNavigate={(_, index) => setActive(index)}
      />
    </div>
  )
}
