import { Grid } from '@memomori-app/shade/core/components/atoms/grid'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const plants = ['Fern', 'Basil', 'Mint', 'Moss', 'Ivy', 'Sage']

export default function Plants() {
  return (
    <div className="w-full">
      <Grid columns={{ base: 2, sm: 3 }} gap={3}>
        {plants.map((plant) => (
          <div key={plant} className="rounded-lg bg-surface-hover p-4">
            <Text>{plant}</Text>
          </div>
        ))}
      </Grid>
    </div>
  )
}
