import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { InlineEdit } from '@memomori-app/shade/core/components/atoms/inline-edit'

export default function Rename() {
  const [name, setName] = useState('Watering plan')
  const [editing, setEditing] = useState(false)

  if (!editing)
    return (
      <Button variant="ghost" onClick={() => setEditing(true)}>
        {name}
      </Button>
    )
  return (
    <InlineEdit
      defaultValue={name}
      selectOnFocus
      onCommit={(next) => {
        setName(next || name)
        setEditing(false)
      }}
      onCancel={() => setEditing(false)}
    />
  )
}
