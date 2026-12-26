import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'

export function ThumbnailFallback({
  extension,
  iconSize = 64,
}: {
  extension: string
  iconSize?: number
}) {
  return (
    <div className="flex items-center justify-center w-full h-full text-faint">
      <FileIcon extension={extension} size={iconSize} />
    </div>
  )
}
