import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

export default function DeleteNote() {
  const { toast } = useToast()
  const [deleted, setDeleted] = useState(false)

  function remove() {
    setDeleted(true)
    toast('Deleted Garden', 8000, {
      label: 'Undo',
      onClick: () => setDeleted(false),
    })
  }

  if (deleted) return <Text variant="description">Garden is gone.</Text>
  return (
    <Button variant="outline" tone="danger" onClick={remove}>
      Delete Garden
    </Button>
  )
}
