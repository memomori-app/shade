import { useState } from 'react'
import { RadioGroup } from '@memomori-app/shade/core/components/molecules/radio-group'

const options = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: 'never', label: 'No end' },
]

export default function Expiry() {
  const [days, setDays] = useState('30')

  return (
    <RadioGroup
      label="The link works for"
      options={options}
      value={days}
      onValueChange={setDays}
    />
  )
}
