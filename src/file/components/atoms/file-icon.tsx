import {
  Book,
  Component,
  File,
  FileArchive,
  FileBraces,
  FileCode,
  FileCog,
  FileDiff,
  FileKey,
  FileLock,
  FileMusic,
  FileSpreadsheet,
  FileTerminal,
  FileText,
  FileType,
  Film,
  Image,
  MapIcon,
  NotepadText,
  Table,
  type LucideIcon,
} from 'lucide-react'
import {
  fileKind,
  type FileKind,
} from '@memomori-app/shade/file/state/domain/file-kind'

const ICONS: Record<FileKind, LucideIcon> = {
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
}: {
  extension: string
  size: number
}) {
  const Icon = ICONS[fileKind(extension)]
  return <Icon size={size} />
}
