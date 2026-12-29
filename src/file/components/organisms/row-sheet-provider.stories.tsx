import { useEffect } from 'react'
import { FolderInput, Trash2 } from 'lucide-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { RowSheetProvider } from '@memomori-app/shade/file/components/organisms/row-sheet-provider'
import { useRowSheet } from '@memomori-app/shade/file/state/contexts/row-sheet-context'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

const actions: MenuAction[] = [
  {
    key: 'move',
    label: 'Move',
    icon: <FolderInput size={20} />,
    onClick: fn(),
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={20} />,
    onClick: fn(),
    danger: true,
    separatorBefore: true,
  },
]

function Row({ autoOpen }: { autoOpen?: boolean }) {
  const sheet = useRowSheet()
  useEffect(() => {
    if (autoOpen) sheet.open(() => actions)
  }, [autoOpen, sheet])
  return (
    <button type="button" onClick={() => sheet.open(() => actions)}>
      notes.md
    </button>
  )
}

const meta = {
  title: 'Organisms/RowSheetProvider',
  component: RowSheetProvider,
  args: { scope: '/', children: <Row /> },
} satisfies Meta<typeof RowSheetProvider>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}
export const SheetOpen: Story = { args: { children: <Row autoOpen /> } }
