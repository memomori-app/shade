import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TableSizePicker } from '@memomori-app/shade/core/components/molecules/table-size-picker'
import { PopoverStage } from '@memomori-app/shade/core/test-fixtures/popover-stage'

const meta = {
  title: 'Molecules/TableSizePicker',
  component: TableSizePicker,
  args: { position: { x: 16, y: 56 }, onSelect: fn(), onClose: fn() },
  render: function Render(args) {
    const [size, setSize] = useState('')
    return (
      <PopoverStage label={`Insert table ${size}`}>
        {(close) => (
          <TableSizePicker
            {...args}
            onSelect={(rows, cols) => {
              args.onSelect(rows, cols)
              setSize(`${rows} × ${cols}`)
            }}
            onClose={() => {
              args.onClose()
              close()
            }}
          />
        )}
      </PopoverStage>
    )
  },
} satisfies Meta<typeof TableSizePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
