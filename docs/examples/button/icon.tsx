import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

export default function WithIcon() {
  return (
    <Flex align="center" gap={3} wrap>
      <Button icon={<Plus />}>New note</Button>
      <Button variant="outline" size="sm" icon={<Trash2 />}>
        Empty trash
      </Button>
    </Flex>
  )
}
