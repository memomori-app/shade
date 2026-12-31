import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

export default function Variants() {
  return (
    <Flex align="center" gap={3} wrap>
      <Button>Save</Button>
      <Button variant="outline">Duplicate</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete</Button>
    </Flex>
  )
}
