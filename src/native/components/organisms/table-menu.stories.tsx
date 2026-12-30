import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TableMenu } from '@memomori-app/shade/native/components/organisms/table-menu'
import { tableTools as table } from '@memomori-app/shade/native/lib/table-tools'

const meta = {
  title: 'Organisms/TableMenu',
  component: TableMenu,
  args: {
    axis: 'row',
    editorRef: { current: null },
    rowTitle: 'Row',
    columnTitle: 'Column',
    row: [
      [table.insertRowAbove, table.insertRowBelow],
      [table.moveRowUp, table.moveRowDown],
      [table.deleteRow],
    ],
    column: [
      [table.insertColumnLeft, table.insertColumnRight],
      [table.moveColumnLeft, table.moveColumnRight],
      [table.alignLeft, table.alignCenter, table.alignRight],
      [table.deleteColumn],
    ],
    onClose: fn(),
  },
} satisfies Meta<typeof TableMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Row: Story = {}
export const Column: Story = { args: { axis: 'column' } }
