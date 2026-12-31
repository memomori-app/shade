import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { PreviewCardHeader } from '@memomori-app/shade/file/components/molecules/preview-card-header'

export default function Card() {
  return (
    <div className="w-full max-w-sm rounded-lg border border-line">
      <PreviewCardHeader path="garden/ferns.md">
        <Button variant="outline" size="sm" href="#ferns">
          Open
        </Button>
      </PreviewCardHeader>
      <div className="p-3">
        <Text>Water every other day.</Text>
      </div>
    </div>
  )
}
