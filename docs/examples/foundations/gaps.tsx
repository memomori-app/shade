import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const gaps = [0.5, 1, 1.5, 2, 3, 4, 6, 8, 12] as const

export default function Gaps() {
  return (
    <Stack gap={3}>
      {gaps.map((gap) => (
        <Flex key={gap} align="center" gap={4}>
          <div className="w-8">
            <Text variant="caption" numeric>
              {gap}
            </Text>
          </div>
          <Flex gap={gap}>
            <div className="size-5 rounded-sm bg-primary" />
            <div className="size-5 rounded-sm bg-primary" />
          </Flex>
          <Text variant="caption" numeric>
            {gap * 4}px
          </Text>
        </Flex>
      ))}
    </Stack>
  )
}
