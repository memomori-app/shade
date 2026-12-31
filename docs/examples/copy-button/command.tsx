import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { CopyButton } from '@memomori-app/shade/core/components/molecules/copy-button'

const command = 'npm install @memomori-app/shade'

export default function Command() {
  return (
    <Flex align="center" gap={2}>
      <Text>{command}</Text>
      <CopyButton text={command} label="Copy the command" size="sm" />
    </Flex>
  )
}
