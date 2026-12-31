import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { InlineNotice } from '@memomori-app/shade/core/components/molecules/inline-notice'

export default function Deleted() {
  return (
    <div className="w-full max-w-md">
      <InlineNotice
        action={
          <Button variant="outline" size="sm">
            Restore
          </Button>
        }
      >
        This note was deleted 3 days ago.
      </InlineNotice>
    </div>
  )
}
