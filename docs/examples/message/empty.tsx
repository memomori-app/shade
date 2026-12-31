import { Sprout } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Message } from '@memomori-app/shade/core/components/atoms/message'

export default function Empty() {
  return (
    <Message
      icon={<Sprout size={24} />}
      title="No plants yet."
      description="Add one to start a watering plan."
      action={
        <Button variant="outline" size="sm">
          Add a plant
        </Button>
      }
    />
  )
}
