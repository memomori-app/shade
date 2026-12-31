import { Plus } from 'lucide-react'
import {
  FloatingAnchor,
  FloatingButton,
} from '@memomori-app/shade/core/components/molecules/floating-button'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const notes = Array.from({ length: 20 }, (_, index) => `Note ${index + 1}`)

export default function NewNote() {
  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4">
        <Stack gap={3}>
          {notes.map((note) => (
            <Text key={note}>{note}</Text>
          ))}
        </Stack>
      </div>
      <FloatingAnchor>
        <FloatingButton label="New note">
          <Plus />
        </FloatingButton>
      </FloatingAnchor>
    </div>
  )
}
