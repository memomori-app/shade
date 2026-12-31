import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const corners = ['rounded', 'rounded-md', 'rounded-lg', 'rounded-full']

export default function Corners() {
  return (
    <Flex gap={8} justify="center" wrap>
      {corners.map((name) => (
        <Stack key={name} align="center" gap={3}>
          <div
            className={`size-16 border border-line-strong bg-surface-subtle ${name}`}
          />
          <Text variant="caption">{name}</Text>
        </Stack>
      ))}
    </Flex>
  )
}
