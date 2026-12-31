import { useState } from 'react'
import { SegmentedControl } from '@memomori-app/shade/core/components/atoms/segmented-control'

const options = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

export default function Views() {
  const [view, setView] = useState('week')

  return (
    <SegmentedControl value={view} options={options} onValueChange={setView} />
  )
}
