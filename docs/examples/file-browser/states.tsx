import { useId, useState } from 'react'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Message } from '@memomori-app/shade/core/components/atoms/message'
import { SegmentedControl } from '@memomori-app/shade/core/components/atoms/segmented-control'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { FileBrowser } from '@memomori-app/shade/file/components/organisms/file-browser'

const states = [
  { value: 'waiting', label: 'Waiting' },
  { value: 'empty', label: 'Empty' },
  { value: 'failed', label: 'Failed' },
  { value: 'uploading', label: 'Uploading' },
] as const

type State = (typeof states)[number]['value']

const uploads = new Map([
  ['beach.png', { percent: 60 }],
  ['sunset.png', { percent: 15 }],
])

export default function States() {
  const [state, setState] = useState<State>('waiting')
  const labelId = useId()

  return (
    <div className="h-full overflow-y-auto p-4">
      <Stack gap={2}>
        <Text id={labelId} variant="label">
          What the folder shows
        </Text>
        <Flex>
          <SegmentedControl
            aria-labelledby={labelId}
            value={state}
            options={states}
            onValueChange={setState}
          />
        </Flex>
      </Stack>
      <FileBrowser
        listing="garden"
        ready={state !== 'waiting'}
        isLoading={state === 'waiting'}
        isError={state === 'failed'}
        onRetry={() => setState('waiting')}
        entries={[]}
        emptyState={
          <Message
            title="This folder is empty."
            description="Drop files here to add them."
          />
        }
        labels={{
          loading: 'Loading the folder',
          error: {
            title: 'Couldn’t load this folder.',
            description: 'Check your connection.',
          },
          count: (count) => `${count} items`,
        }}
        list={{
          selected: new Set(),
          selecting: false,
          onOpen: () => {},
          getActions: () => [],
          uploads: state === 'uploading' ? uploads : undefined,
        }}
        selection={{ count: 0, onClear: () => {}, actions: [] }}
      />
    </div>
  )
}
