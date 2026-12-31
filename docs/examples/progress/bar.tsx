import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ProgressBar } from '@memomori-app/shade/core/components/atoms/progress-bar'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

export default function Storage() {
  const [used, setUsed] = useState(0.4)

  return (
    <div className="w-full max-w-sm">
      <Stack gap={4}>
        <ProgressBar
          label="Storage"
          ratio={used}
          valueText={`${Math.round(used * 10)} of 10 GB`}
          danger={used > 0.8}
        />
        <Button
          variant="outline"
          onClick={() => setUsed(used >= 1 ? 0.1 : used + 0.1)}
        >
          Add 1 GB
        </Button>
      </Stack>
    </div>
  )
}
