import { useState } from 'react'
import { Combobox } from '@memomori-app/shade/core/components/atoms/combobox'
import { useToast } from '@memomori-app/shade/core/state/contexts/toast-context'

const options = [
  { value: 'basil', label: 'Basil' },
  { value: 'fern', label: 'Fern' },
  { value: 'mint', label: 'Mint' },
  { value: 'moss', label: 'Moss' },
  { value: 'ivy', label: 'Ivy', description: 'Sold out', disabled: true },
]

export default function PickPlant() {
  const { toast } = useToast()
  const [plant, setPlant] = useState('fern')

  return (
    <Combobox
      aria-label="Plant"
      value={plant}
      options={options}
      onValueChange={setPlant}
      search={{ label: 'Search', empty: 'No plant by that name.' }}
      action={{ label: 'Add a plant…', onClick: () => toast('Add a plant') }}
    />
  )
}
