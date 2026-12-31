import { useState } from 'react'
import { Center } from '@memomori-app/shade/core/components/atoms/center'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { DropLabel } from '@memomori-app/shade/file/components/atoms/drop-label'
import { useFileDrop } from '@memomori-app/shade/file/hooks/use-file-drop'

export default function DropFiles() {
  const [names, setNames] = useState<string[]>([])
  const { target, reading } = useFileDrop((files) =>
    setNames(files.map((file) => file.name)),
  )

  return (
    <div data-drop-directory="garden" className="flex h-full">
      <Center fill>
        <Text variant="description">
          {names.join(', ') || 'Drag files here'}
        </Text>
      </Center>
      {target && <DropLabel at={target}>Upload to Garden</DropLabel>}
      {reading && <DropLabel icon="busy">Reading files…</DropLabel>}
    </div>
  )
}
