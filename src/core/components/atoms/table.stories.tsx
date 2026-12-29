import type { Meta, StoryObj } from '@storybook/react-vite'
import { Trash2 } from 'lucide-react'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Table } from '@memomori-app/shade/core/components/atoms/table'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

type Plant = { name: string; pots: number; watered: string }

const plants: Plant[] = [
  { name: 'Fern', pots: 2, watered: '2026/07/25' },
  { name: 'Basil', pots: 12, watered: '2026/07/24' },
  {
    name: 'Monstera from the office, moved here in the spring and not repotted since',
    pots: 1,
    watered: '2026/06/30',
  },
]

const meta = {
  title: 'Atoms/Table',
  component: Table<Plant>,
  args: {
    label: 'Plants',
    rows: plants,
    rowKey: (plant) => plant.name,
    columns: [
      {
        header: 'Name',
        cell: (plant) => (
          <span className="block truncate font-medium">{plant.name}</span>
        ),
      },
      {
        header: 'Watered',
        width: 28,
        from: 'sm',
        cell: (plant) => <Text variant="caption">{plant.watered}</Text>,
      },
      {
        header: 'Pots',
        width: 20,
        align: 'end',
        cell: (plant) => <Text numeric>{plant.pots}</Text>,
      },
      {
        width: 9,
        cell: (plant) => (
          <IconButton label={`Remove ${plant.name}`}>
            <Trash2 />
          </IconButton>
        ),
      },
    ],
  },
  argTypes: {
    columns: { control: false },
    rows: { control: false },
    rowKey: { control: false },
  },
} satisfies Meta<typeof Table<Plant>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const HeaderFromLarge: Story = {
  args: { headerFrom: 'lg' },
  globals: { viewport: { value: 'laptop', isRotated: false } },
}
export const NoHeaderBelowLarge: Story = {
  args: { headerFrom: 'lg' },
  globals: { viewport: { value: 'mobile1', isRotated: false } },
}
export const OneRow: Story = { args: { rows: plants.slice(0, 1) } }
