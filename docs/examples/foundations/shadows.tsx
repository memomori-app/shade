import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const shadows = ['shadow-raised', 'shadow-floating', 'shadow-dialog']

export default function Shadows() {
  return (
    <Flex gap={8} justify="center" wrap>
      {shadows.map((name) => (
        <Stack key={name} align="center" gap={3}>
          <div
            className={`size-20 rounded-lg border border-line bg-surface ${name}`}
          />
          <Text variant="caption">{name}</Text>
        </Stack>
      ))}
    </Flex>
  )
}
