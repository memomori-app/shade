import { useState } from 'react'
import { Select } from '@memomori-app/shade/core/components/atoms/select'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const options = [
  { value: '1', label: 'Every day' },
  { value: '2', label: 'Every other day' },
  { value: '7', label: 'Once a week' },
]

export default function Reminder() {
  const [days, setDays] = useState('2')
  const picked = options.find(({ value }) => value === days)!

  return (
    <Text as="div">
      Water the fern: {picked.label.toLowerCase()}.{' '}
      <Select
        link="Change"
        value={days}
        options={options}
        onValueChange={setDays}
      />
    </Text>
  )
}
