import { IMAGE_EXTENSIONS } from '@memomori-app/shade/core/utils/path'

export type FileKind =
  | 'note'
  | 'drawing'
  | 'image'
  | 'book'
  | 'document'
  | 'code'
  | 'data'
  | 'config'
  | 'script'
  | 'table'
  | 'map'
  | 'spreadsheet'
  | 'audio'
  | 'video'
  | 'archive'
  | 'font'
  | 'diff'
  | 'key'
  | 'lock'
  | 'other'

const EXTENSIONS: Record<Exclude<FileKind, 'other'>, readonly string[]> = {
  note: ['.md'],
  drawing: ['.excalidraw'],
  image: [...IMAGE_EXTENSIONS],
  book: ['.epub', '.mobi', '.azw', '.azw3', '.fb2', '.fbz', '.cbz'],
  document: ['.txt', '.pdf', '.doc', '.docx', '.rtf', '.odt'],
  code: [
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
  data: ['.json', '.jsonc', '.xml'],
  config: ['.yaml', '.yml', '.toml', '.ini', '.conf', '.cfg'],
  script: ['.sh', '.bash', '.zsh', '.fish', '.ps1', '.bat'],
  table: ['.csv', '.tsv'],
  map: ['.geojson'],
  spreadsheet: ['.xls', '.xlsx', '.ods'],
  audio: ['.mp3', '.wav', '.flac', '.ogg', '.m4a', '.aac', '.opus'],
  video: ['.mp4', '.mov', '.webm', '.mkv', '.avi', '.m4v'],
  archive: ['.zip', '.tar', '.gz', '.tgz', '.rar', '.7z', '.bz2', '.xz'],
  font: ['.ttf', '.otf', '.woff', '.woff2'],
  diff: ['.diff', '.patch'],
  key: ['.pem', '.key', '.crt', '.cer', '.p12'],
  lock: ['.lock'],
}

const KINDS = new Map(
  Object.entries(EXTENSIONS).flatMap(([kind, extensions]) =>
    extensions.map((extension) => [extension, kind as FileKind] as const),
  ),
)

export function fileKind(extension: string): FileKind {
  return KINDS.get(extension.toLowerCase()) ?? 'other'
}
