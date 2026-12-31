import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { InlineConfirm } from '@memomori-app/shade/core/components/molecules/inline-confirm'

export default function RevokeKey() {
  const [asking, setAsking] = useState(true)

  if (!asking)
    return (
      <Button variant="outline" onClick={() => setAsking(true)}>
        Delete the key
      </Button>
    )
  return (
    <div className="w-full max-w-md">
      <InlineConfirm
        title="Delete this key?"
        description="Apps that use it stop working at once."
        confirmLabel="Delete"
        destructive
        pending={false}
        onConfirm={() => setAsking(false)}
        onClose={() => setAsking(false)}
      />
    </div>
  )
}
