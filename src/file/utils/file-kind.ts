import {
  IMAGE_EXTENSIONS,
  getExtension,
} from '@memomori-app/shade/core/utils/path'

export const EXTENSIONS = {
  markdown: ['.md', '.markdown'],
  drawing: ['.excalidraw'],
  table: ['.csv', '.tsv'],
  map: ['.geojson'],
  image: [...IMAGE_EXTENSIONS],
  video: ['.mp4', '.mov', '.webm', '.mkv', '.avi', '.m4v', '.ogv'],
  audio: ['.mp3', '.wav', '.flac', '.ogg', '.oga', '.m4a', '.aac', '.opus'],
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
