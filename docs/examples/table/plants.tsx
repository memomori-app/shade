import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Table } from '@memomori-app/shade/core/components/atoms/table'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const start = [
  { name: 'Fern', pots: 2, watered: 'July 25' },
  { name: 'Basil', pots: 12, watered: 'July 24' },
  { name: 'Mint', pots: 1, watered: 'June 30' },
]

export default function Plants() {
  const [plants, setPlants] = useState(start)

  return (
    <div className="w-full">
      <Table
        label="Plants"
        rows={plants}
        rowKey={(plant) => plant.name}
        columns={[
          {
            header: 'Name',
            cell: (plant) => <Text strong>{plant.name}</Text>,
          },
          {
            header: 'Watered',
            width: 28,
            from: 'sm',
            cell: (plant) => <Text variant="caption">{plant.watered}</Text>,
          },
          {
            header: 'Pots',
            width: 16,
            align: 'end',
            cell: (plant) => <Text numeric>{plant.pots}</Text>,
          },
          {
            header: 'Actions',
            headerHidden: true,
            width: 9,
            cell: ({ name }) => (
              <IconButton
                label={`Remove ${name}`}
                onClick={() =>
                  setPlants(plants.filter((plant) => plant.name !== name))
                }
              >
                <Trash2 />
              </IconButton>
            ),
          },
        ]}
      />
    </div>
  )
}
