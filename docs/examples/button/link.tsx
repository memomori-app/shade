import { ExternalLink } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'

export default function LinkButton() {
  return (
    <Button
      variant="outline"
      href="https://github.com/memomori-app/shade"
      newTab
      icon={<ExternalLink />}
    >
      Open the code
    </Button>
  )
}
