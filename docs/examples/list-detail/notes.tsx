import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { SidePanelRow } from '@memomori-app/shade/core/components/atoms/side-panel-row'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { ListDetail } from '@memomori-app/shade/core/components/molecules/list-detail'

const notes = ['Ferns', 'Watering plan', 'Soil']

export default function Notes() {
  const [open, setOpen] = useState<string>()

  return (
    <div className="flex h-full">
      <ListDetail
        list={
          <div className="p-3">
            {notes.map((note) => (
              <SidePanelRow
                key={note}
                aria-current={note === open ? 'page' : undefined}
                onClick={() => setOpen(note)}
              >
                {note}
              </SidePanelRow>
            ))}
          </div>
        }
        detail={
          open && (
            <div className="p-4">
              <Text strong>{open}</Text>
              <Button
                variant="ghost"
                edge="start"
                onClick={() => setOpen(undefined)}
              >
                Close
              </Button>
            </div>
          )
        }
        onBack={() => setOpen(undefined)}
      />
    </div>
  )
}
