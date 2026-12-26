import { prefixFileName } from '@memomori-app/shade/core/utils/path'

export function withDirectoryPrefix(file: File, directoryPath?: string) {
  if (!directoryPath) return file
  return new File([file], prefixFileName(file.name, directoryPath), {
    type: file.type,
    lastModified: file.lastModified,
  })
}
