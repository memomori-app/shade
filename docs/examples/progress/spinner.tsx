import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Spinner } from '@memomori-app/shade/core/components/atoms/spinner'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export default function Saving() {
  return (
    <Flex align="center" gap={2}>
      <Spinner size={14} />
      <Text>Saving</Text>
    </Flex>
  )
}
