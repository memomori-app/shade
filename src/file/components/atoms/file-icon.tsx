import {
  AppWindow,
  Book,
  Box,
  CalendarDays,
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
  LayoutDashboard,
  MapIcon,
  Notebook,
  NotepadText,
  Table,
  type LucideIcon,
} from 'lucide-react'
import { EXTENSIONS } from '@memomori-app/shade/file/utils/file-kind'

const ICON_GROUPS: [LucideIcon, string[]][] = [
  [NotepadText, EXTENSIONS.markdown],
  [Component, EXTENSIONS.drawing],
  [Image, EXTENSIONS.image],
  [Book, EXTENSIONS.ebook],
  [FileText, ['.txt', ...EXTENSIONS.pdf, '.doc', '.docx', '.rtf', '.odt']],
  [
    FileCode,
    [
      '.ts',
      '.tsx',
      '.js',
      '.jsx',
      '.mjs',
      '.cjs',
      '.go',
      '.py',
      '.rb',
      '.rs',
      '.java',
      '.kt',
      '.swift',
      '.c',
      '.h',
      '.cpp',
      '.hpp',
      '.cs',
      '.php',
      '.lua',
      '.css',
      '.scss',
      '.vue',
      '.svelte',
      '.sql',
    ],
  ],
  [AppWindow, EXTENSIONS.html],
  [FileBraces, ['.json', '.jsonc', '.xml']],
  [FileCog, ['.yaml', '.yml', '.toml', '.ini', '.conf', '.cfg']],
  [FileTerminal, ['.sh', '.bash', '.zsh', '.fish', '.ps1', '.bat']],
  [Table, EXTENSIONS.table],
  [MapIcon, EXTENSIONS.map],
  [Notebook, ['.ipynb']],
  [CalendarDays, EXTENSIONS.calendar],
  [LayoutDashboard, EXTENSIONS.canvas],
  [FileSpreadsheet, ['.xls', '.xlsx', '.ods']],
  [FileMusic, EXTENSIONS.audio],
  [Film, EXTENSIONS.video],
  [Box, EXTENSIONS.model],
  [FileArchive, ['.zip', '.tar', '.gz', '.tgz', '.rar', '.7z', '.bz2', '.xz']],
  [FileType, ['.ttf', '.otf', '.woff', '.woff2']],
  [FileDiff, ['.diff', '.patch']],
  [FileKey, ['.pem', '.key', '.crt', '.cer', '.p12']],
  [FileLock, ['.lock']],
]

const ICONS_BY_EXTENSION = new Map(
  ICON_GROUPS.flatMap(([icon, extensions]) =>
    extensions.map((extension) => [extension, icon] as const),
  ),
)

export const fileIconFor = (extension: string): LucideIcon =>
  ICONS_BY_EXTENSION.get(extension.toLowerCase()) ?? File

export function FileIcon({
  extension,
  size,
}: {
  extension: string
  size: number
}) {
  const Icon = fileIconFor(extension)
  return <Icon size={size} />
}
