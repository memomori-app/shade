import { BlobThumbnail } from '@memomori-app/shade/file/components/molecules/blob-thumbnail'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'

const hash = 'LEHV6nWB2yk8pyo0adR*.7kCMdnj'

export default function Thumbnails() {
  return (
    <Flex gap={4} wrap>
      <div className="size-32 overflow-hidden rounded-lg">
        <BlobThumbnail
          thumbnailUrl="/hills.svg"
          blurhash={hash}
          fallbackExtension=".svg"
          alt="Hills at dusk"
        />
      </div>
      <div className="size-32 overflow-hidden rounded-lg">
        <BlobThumbnail
          thumbnailUrl={null}
          blurhash={hash}
          fallbackExtension=".png"
          alt="A picture that is loading"
        />
      </div>
      <div className="flex size-32 overflow-hidden rounded-lg bg-surface-hover">
        <BlobThumbnail
          thumbnailUrl={null}
          blurhash={null}
          fallbackExtension=".pdf"
          alt="A PDF"
        />
      </div>
    </Flex>
  )
}
