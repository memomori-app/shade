import { useId, useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { SegmentedControl } from '@memomori-app/shade/core/components/atoms/segmented-control'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { SkeletonRows } from '@memomori-app/shade/core/components/atoms/skeleton'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const states = [
  { value: 'waiting', label: 'Waiting' },
  { value: 'empty', label: 'Empty' },
  { value: 'failed', label: 'Failed' },
  { value: 'full', label: 'Full' },
] as const

type State = (typeof states)[number]['value']

export default function Notes() {
  const [state, setState] = useState<State>('waiting')
  const labelId = useId()
  const fill = () => setState('full')

  return (
    <div className="mx-auto w-full max-w-md p-6">
      <Stack gap={6}>
        <Text id={labelId} variant="label">
          What the list shows
        </Text>
        <SegmentedControl
          aria-labelledby={labelId}
          value={state}
          options={states}
          onValueChange={setState}
        />
        {state === 'waiting' && <SkeletonRows count={3} rowHeight={36} />}
        {state === 'empty' && (
          <Message
            title="No notes yet."
            description="The notes you write show up here."
            action={<Button onClick={fill}>New note</Button>}
          />
        )}
        {state === 'failed' && (
          <Message
            title="Couldn’t load the notes."
            description="Check your connection."
            onRetry={fill}
          />
        )}
        {state === 'full' && (
          <Stack>
            <SidePanelRow>Garden</SidePanelRow>
            <SidePanelRow>Ferry times</SidePanelRow>
            <SidePanelRow>Watering plan</SidePanelRow>
          </Stack>
        )}
      </Stack>
    </div>
  )
}
