import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TablePickerPanel } from '@memomori-app/shade/core/components/molecules/table-picker-panel'
import { PopoverStage } from '@memomori-app/shade/core/test-fixtures/popover-stage'

const meta = {
  title: 'Molecules/TablePickerPanel',
  component: TablePickerPanel,
  args: { position: { x: 16, y: 56 }, onSelect: fn(), onClose: fn() },
  render: function Render(args) {
    const [size, setSize] = useState('')
    return (
      <PopoverStage label={`Insert table ${size}`}>
        {(close) => (
          <TablePickerPanel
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
} satisfies Meta<typeof TablePickerPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
