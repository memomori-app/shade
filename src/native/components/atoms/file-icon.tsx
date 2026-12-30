import Book from 'lucide-react-native/icons/book'
import Component from 'lucide-react-native/icons/component'
import File from 'lucide-react-native/icons/file'
import FileArchive from 'lucide-react-native/icons/file-archive'
import FileBraces from 'lucide-react-native/icons/file-braces'
import FileCode from 'lucide-react-native/icons/file-code'
import FileCog from 'lucide-react-native/icons/file-cog'
import FileDiff from 'lucide-react-native/icons/file-diff'
import FileKey from 'lucide-react-native/icons/file-key'
import FileLock from 'lucide-react-native/icons/file-lock'
import FileMusic from 'lucide-react-native/icons/file-music'
import FileSpreadsheet from 'lucide-react-native/icons/file-spreadsheet'
import FileTerminal from 'lucide-react-native/icons/file-terminal'
import FileText from 'lucide-react-native/icons/file-text'
import FileType from 'lucide-react-native/icons/file-type'
import Film from 'lucide-react-native/icons/film'
import Image from 'lucide-react-native/icons/image'
import MapIcon from 'lucide-react-native/icons/map'
import NotepadText from 'lucide-react-native/icons/notepad-text'
import Table from 'lucide-react-native/icons/table'
import {
  fileKind,
  type FileKind,
} from '@memomori-app/shade/file/state/domain/file-kind'
import type { Colors } from '@memomori-app/shade/native/lib/colors'
import type { Icon } from '@memomori-app/shade/native/lib/icon'
import { useTheme } from '@memomori-app/shade/native/state/contexts/theme-context'

const ICONS: Record<FileKind, Icon> = {
  note: NotepadText,
  drawing: Component,
  image: Image,
  book: Book,
  document: FileText,
  code: FileCode,
  data: FileBraces,
  config: FileCog,
  script: FileTerminal,
  table: Table,
  map: MapIcon,
  spreadsheet: FileSpreadsheet,
  audio: FileMusic,
  video: Film,
  archive: FileArchive,
  font: FileType,
  diff: FileDiff,
  key: FileKey,
  lock: FileLock,
  other: File,
}

export function FileIcon({
  extension,
  size,
  color = 'faint',
}: {
  extension: string
  size: number
  color?: keyof Colors
}) {
  const { colors } = useTheme()
  const Icon = ICONS[fileKind(extension)]
  return <Icon size={size} color={colors[color]} />
}
