import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export default function Note() {
  return (
    <Stack gap={1}>
      <Text strong>Watering plan</Text>
      <Text variant="caption">Changed 2 days ago</Text>
    </Stack>
  )
}
