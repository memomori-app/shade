import { useState } from 'react'
import { SwitchSection } from '@memomori-app/shade/core/components/molecules/switch-section'
import { CopyableLink } from '@memomori-app/shade/core/components/molecules/copyable-link'

export default function Sharing() {
  const [shared, setShared] = useState(true)

  return (
    <div className="w-full max-w-md">
      <SwitchSection
        title="Share with a link"
        checked={shared}
        onCheckedChange={setShared}
      >
        <CopyableLink url="https://example.com/garden" />
      </SwitchSection>
    </div>
  )
}
