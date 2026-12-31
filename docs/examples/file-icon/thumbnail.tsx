import { ImageThumbnail } from '@memomori-app/shade/file/components/molecules/image-thumbnail'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const hash = 'LEHV6nWB2yk8pyo0adR*.7kCMdnj'

export default function Thumbnails() {
  return (
    <Flex gap={4} wrap>
      <div className="size-32 overflow-hidden rounded-lg">
        <ImageThumbnail
          thumbnailUrl="/hills.svg"
          blurhash={hash}
          fallbackExtension=".svg"
          alt="Hills at dusk"
        />
      </div>
      <div className="size-32 overflow-hidden rounded-lg">
        <ImageThumbnail
          thumbnailUrl={null}
          blurhash={hash}
          fallbackExtension=".png"
          alt="A picture that is loading"
        />
      </div>
      <div className="flex size-32 overflow-hidden rounded-lg bg-surface-hover">
        <ImageThumbnail
          thumbnailUrl={null}
          blurhash={null}
          fallbackExtension=".pdf"
          alt="A PDF"
        />
      </div>
    </Flex>
  )
}
