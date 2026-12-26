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
  FileVideoCamera,
  Image,
  MapIcon,
  NotepadText,
  Table,
  type LucideIcon,
} from 'lucide-react'
import { IMAGE_EXTENSIONS } from '@memomori-app/shade/core/utils/path'

const ICON_GROUPS: [LucideIcon, string[]][] = [
  [NotepadText, ['.md']],
  [Component, ['.excalidraw']],
  [Image, [...IMAGE_EXTENSIONS]],
  [Book, ['.epub', '.mobi', '.azw', '.azw3', '.fb2', '.fbz', '.cbz']],
  [FileText, ['.txt', '.pdf', '.doc', '.docx', '.rtf', '.odt']],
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
      '.html',
      '.css',
      '.scss',
      '.vue',
      '.svelte',
      '.sql',
    ],
  ],
  [FileBraces, ['.json', '.jsonc', '.xml']],
  [FileCog, ['.yaml', '.yml', '.toml', '.ini', '.conf', '.cfg']],
  [FileTerminal, ['.sh', '.bash', '.zsh', '.fish', '.ps1', '.bat']],
  [Table, ['.csv', '.tsv']],
  [MapIcon, ['.geojson']],
  [FileSpreadsheet, ['.xls', '.xlsx', '.ods']],
  [FileMusic, ['.mp3', '.wav', '.flac', '.ogg', '.m4a', '.aac', '.opus']],
  [FileVideoCamera, ['.mp4', '.mov', '.webm', '.mkv', '.avi', '.m4v']],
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

export function FileIcon({
  extension,
  size,
}: {
  extension: string
  size: number
}) {
  const Icon = ICONS_BY_EXTENSION.get(extension.toLowerCase()) ?? File
  return <Icon size={size} />
}
