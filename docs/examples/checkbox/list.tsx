import { useState } from 'react'
import { Checkbox } from '@memomori-app/shade/core/components/atoms/checkbox'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const plants = ['Fern', 'Basil', 'Mint']

export default function Plants() {
  const [picked, setPicked] = useState(['Fern'])
  const all = picked.length === plants.length

  return (
    <Stack gap={3}>
      <Checkbox
        label="All plants"
        checked={all}
        indeterminate={picked.length > 0 && !all}
        onCheckedChange={(on) => setPicked(on ? plants : [])}
      />
      {plants.map((plant) => (
        <Checkbox
          key={plant}
          label={plant}
          checked={picked.includes(plant)}
          onCheckedChange={(on) =>
            setPicked(
              on ? [...picked, plant] : picked.filter((p) => p !== plant),
            )
          }
        />
      ))}
    </Stack>
  )
}
