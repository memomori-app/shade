import { ArrowDown, ArrowUp, Code, Ellipsis, Trash2, Type } from 'lucide-react'
import type {
  NotebookCellActions,
  NotebookCellKind,
} from '@memomori-app/shade/code/lib/notebook'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { ActionMenu } from '@memomori-app/shade/core/components/molecules/action-menu'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'

const codeIcon = <Code size={16} />
const textIcon = <Type size={16} />

export function NotebookCellMenu({
  kind,
  onAdd,
  onMove,
  onChangeKind,
  onDelete,
}: NotebookCellActions & { kind: NotebookCellKind }) {
  const actions: MenuAction[] = []
  if (onAdd)
    actions.push(
      {
        key: 'add-code',
        label: 'Add code below',
        icon: codeIcon,
        onClick: () => onAdd('code'),
      },
      {
        key: 'add-text',
        label: 'Add text below',
        icon: textIcon,
        onClick: () => onAdd('text'),
      },
    )
  if (onMove)
    actions.push(
      {
        key: 'up',
        label: 'Move up',
        icon: <ArrowUp size={16} />,
        onClick: () => onMove(-1),
      },
      {
        key: 'down',
        label: 'Move down',
        icon: <ArrowDown size={16} />,
        onClick: () => onMove(1),
      },
    )
  if (onChangeKind)
    actions.push({
      key: 'change-kind',
      label: kind === 'code' ? 'Change to text' : 'Change to code',
      icon: kind === 'code' ? textIcon : codeIcon,
      onClick: () => onChangeKind(kind === 'code' ? 'text' : 'code'),
    })
  if (onDelete)
    actions.push({
      key: 'delete',
      label: 'Delete cell',
      icon: <Trash2 size={16} />,
      danger: true,
      onClick: onDelete,
    })
  if (actions.length === 0) return null

  return (
    <ActionMenu
      trigger={
        <IconButton size="sm" variant="outline" label="Cell actions">
          <Ellipsis />
        </IconButton>
      }
      triggerContent={<Ellipsis />}
      actions={actions}
    />
  )
}
