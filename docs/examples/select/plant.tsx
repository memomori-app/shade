import { useState } from 'react'
import { Select } from '@memomori-app/shade/core/components/atoms/select'

const options = [
  { value: 'fern', label: 'Fern' },
  { value: 'basil', label: 'Basil' },
  { value: 'mint', label: 'Mint' },
]

export default function PickPlant() {
  const [plant, setPlant] = useState<string | null>(null)

  return (
    <Select
      aria-label="Plant"
      placeholder="Pick a plant"
      value={plant}
      options={options}
      onValueChange={setPlant}
    />
  )
}
