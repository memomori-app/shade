import Download from 'lucide-react-native/icons/download'
import FolderInput from 'lucide-react-native/icons/folder-input'
import Link from 'lucide-react-native/icons/link'
import Pencil from 'lucide-react-native/icons/pencil'
import Trash from 'lucide-react-native/icons/trash-2'
import type { MenuAction } from '@memomori-app/shade/native/lib/menu-action'

export function renameAction(onPress: () => void): MenuAction {
  return { key: 'edit', label: 'Rename', Icon: Pencil, onPress }
}

export function copyLinkAction(onPress: () => void): MenuAction {
  return { key: 'copy-link', label: 'Copy link', Icon: Link, onPress }
}

export function downloadAction(onPress: () => void): MenuAction {
  return { key: 'download', label: 'Download', Icon: Download, onPress }
}

export function moveAction(onPress: () => void): MenuAction {
  return { key: 'move', label: 'Move', Icon: FolderInput, onPress }
}

export function deleteAction(
  onPress: () => void,
  disabled?: boolean,
): MenuAction {
  return {
    key: 'delete',
    label: 'Delete',
    Icon: Trash,
    danger: true,
    separatorBefore: true,
    disabled,
    onPress,
  }
}
