import { Download, FolderInput, Link, Pencil, Trash2 } from 'lucide-react'
import type { MenuAction } from '@memomori-app/shade/core/lib/menu-action'
import { formatItemCount } from '@memomori-app/shade/core/utils/format'
import type { SelectionAction } from '@memomori-app/shade/file/state/domain/list-entry'

const ICON_SIZE = 16

export function renameAction(onEdit: () => void): MenuAction {
  return {
    key: 'edit',
    label: 'Rename',
    icon: <Pencil size={ICON_SIZE} />,
    onClick: onEdit,
  }
}

export function copyLinkAction(onCopyLink: () => Promise<boolean>): MenuAction {
  return {
    key: 'copy-link',
    label: 'Copy link',
    doneLabel: 'Link copied',
    icon: <Link size={ICON_SIZE} />,
    onClick: onCopyLink,
  }
}

export function downloadAction(onDownload: () => void): MenuAction {
  return {
    key: 'download',
    label: 'Download',
    icon: <Download size={ICON_SIZE} />,
    onClick: onDownload,
  }
}

export function moveAction(onMove: () => void): MenuAction {
  return {
    key: 'move',
    label: 'Move',
    icon: <FolderInput size={ICON_SIZE} />,
    onClick: onMove,
  }
}

export function deleteAction(
  onDelete: () => void,
  disabled?: boolean,
): MenuAction {
  return {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 size={ICON_SIZE} />,
    onClick: onDelete,
    danger: true,
    disabled,
  }
}

export function buildSelectionActions(
  actions: SelectionAction[],
  count: number,
): MenuAction[] {
  return actions.map((action) => ({
    key: action.key,
    label:
      count > 1 ? `${action.label} ${formatItemCount(count)}` : action.label,
    icon: action.icon,
    onClick: action.onClick,
    pending: action.pending,
    disabled: action.disabled || action.pending,
    danger: action.danger,
    separatorBefore: action.danger,
  }))
}
