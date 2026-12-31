import { useState } from 'react'
import { SidePanel } from '@memomori-app/shade/core/components/atoms/side-panel'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SidePanelSection } from '@memomori-app/shade/core/components/atoms/side-panel-section'

const parts = ['Overview', 'Watering', 'Light']

export default function Contents() {
  const [current, setCurrent] = useState('Overview')

  return (
    <div className="flex h-full w-72 max-w-full border-r border-line">
      <SidePanel gap={8}>
        <SidePanelSection title="On this page">
          {parts.map((part) => (
            <SidePanelRow
              key={part}
              aria-current={part === current ? 'location' : undefined}
              onClick={() => setCurrent(part)}
            >
              {part}
            </SidePanelRow>
          ))}
        </SidePanelSection>
        <SidePanelSection title="Linked from" count="2">
          <SidePanelRow>Journal</SidePanelRow>
          <SidePanelRow>Greenhouse</SidePanelRow>
        </SidePanelSection>
      </SidePanel>
    </div>
  )
}
