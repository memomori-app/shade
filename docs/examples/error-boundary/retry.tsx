import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ErrorBoundary } from '@memomori-app/shade/core/components/atoms/error-boundary'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

function Fragile() {
  const [broken, setBroken] = useState(false)
  if (broken) throw new Error('The preview broke')
  return (
    <Button variant="outline" onClick={() => setBroken(true)}>
      Break the preview
    </Button>
  )
}

export default function Preview() {
  return (
    <ErrorBoundary
      fallback={(retry) => (
        <Message title="Couldn’t show the preview." onRetry={retry} />
      )}
    >
      <Fragile />
    </ErrorBoundary>
  )
}
