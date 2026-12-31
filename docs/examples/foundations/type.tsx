import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export default function Variants() {
  return (
    <Stack gap={4}>
      <Text variant="title">title: Watering plan</Text>
      <Text variant="heading">heading: This week</Text>
      <Text variant="overline">overline: Plants</Text>
      <Text variant="label">label: Name</Text>
      <Text variant="body">body: Water the ferns every other day.</Text>
      <Text variant="description">description: Less in winter.</Text>
      <Text variant="caption">caption: Changed July 25</Text>
      <Text variant="error">error: The plan was not saved.</Text>
    </Stack>
  )
}
