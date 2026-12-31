import { ImagePreview } from '@memomori-app/shade/file/components/organisms/image-preview'

export default function Picture() {
  return (
    <div className="flex h-full flex-col overflow-auto">
      <ImagePreview url="/hills.svg" fileName="hills.svg" />
    </div>
  )
}
