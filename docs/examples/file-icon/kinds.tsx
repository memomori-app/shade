import { FileIcon } from '@memomori-app/shade/file/components/atoms/file-icon'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

const extensions =
  '.md .png .pdf .epub .ts .json .csv .ics .canvas .html .ipynb .mp3 .mp4 .zip'.split(
    ' ',
  )

export default function Kinds() {
  return (
    <div className="w-full">
      <Grid columns={{ base: 2, sm: 5 }} gap={4}>
        {extensions.map((extension) => (
          <Flex key={extension} align="center" gap={2}>
            <FileIcon extension={extension} size={20} />
            <Text>{extension}</Text>
          </Flex>
        ))}
      </Grid>
    </div>
  )
}
