import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

export default function Actions() {
  return (
    <Flex align="center" gap={2} wrap>
      <Button>Save</Button>
      <Button variant="outline">Preview</Button>
      <Button variant="ghost">Cancel</Button>
    </Flex>
  )
}
