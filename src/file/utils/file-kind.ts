import {
  IMAGE_EXTENSIONS,
  getExtension,
  MODEL_EXTENSIONS,
  VIDEO_EXTENSIONS,
} from '@memomori-app/shade/core/utils/path'

export const EXTENSIONS = {
  markdown: ['.md', '.markdown'],
  drawing: ['.excalidraw'],
  table: ['.csv', '.tsv'],
  map: ['.geojson', '.gpx'],
  calendar: ['.ics'],
  canvas: ['.canvas'],
  html: ['.html', '.htm'],
  image: [...IMAGE_EXTENSIONS],
  video: [...VIDEO_EXTENSIONS],
  audio: ['.mp3', '.wav', '.flac', '.ogg', '.oga', '.m4a', '.aac', '.opus'],
  model: [...MODEL_EXTENSIONS],
  pdf: ['.pdf'],
  ebook: ['.epub', '.mobi', '.azw', '.azw3', '.fb2', '.fbz', '.cbz'],
}

export type FileKind = keyof typeof EXTENSIONS

const KINDS_BY_EXTENSION = new Map(
  (Object.keys(EXTENSIONS) as FileKind[]).flatMap((kind) =>
    EXTENSIONS[kind].map((extension) => [extension, kind] as const),
  ),
)

export function fileKindOf(path: string): FileKind | undefined {
  return KINDS_BY_EXTENSION.get(getExtension(path).toLowerCase())
}
