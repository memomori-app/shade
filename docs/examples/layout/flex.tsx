import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Divider } from '@memomori-app/shade/core/components/atoms/divider'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export default function Header() {
  return (
    <div className="w-full">
      <Flex align="center" justify="between" gap={4}>
        <Text strong>Garden</Text>
        <Button size="sm">New note</Button>
      </Flex>
      <div className="py-3">
        <Divider />
      </div>
      <Text variant="description">12 notes</Text>
    </div>
  )
}
