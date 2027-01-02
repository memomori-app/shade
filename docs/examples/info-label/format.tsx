import { ArrowRightLeft } from 'lucide-react'
import { InfoLabel } from '@memomori-app/shade/core/components/atoms/info-label'

export default function Format() {
  return (
    <InfoLabel icon={<ArrowRightLeft aria-hidden />} label="JPEG">
      You’re seeing a JPEG copy. Download gives you the original.
    </InfoLabel>
  )
}
