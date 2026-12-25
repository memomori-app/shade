import type { Meta, StoryObj } from '@storybook/react-vite'
import { FileIcon } from '@memomori-app/shade/core/components/atoms/file-icon'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Grid } from '@memomori-app/shade/core/components/atoms/grid'

const meta = {
  title: 'Atoms/FileIcon',
  component: FileIcon,
  args: { extension: '.md', size: 16 },
} satisfies Meta<typeof FileIcon>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Large: Story = { args: { size: 64 } }

const extensions = [
  '.md',
  '.excalidraw',
  '.png',
  '.pdf',
  '.epub',
  '.ts',
  '.json',
  '.yaml',
  '.sh',
  '.csv',
  '.geojson',
  '.xlsx',
  '.mp3',
  '.mp4',
  '.zip',
  '.woff2',
  '.patch',
  '.pem',
  '.lock',
  '.unknown',
]

export const Gallery: Story = {
  argTypes: { extension: { control: false } },
  render: ({ size }) => (
    <div className="max-w-2xl text-sm">
      <Grid columns={{ min: 36 }} gap={4}>
        {extensions.map((extension) => (
          <Flex key={extension} align="center" gap={2}>
            <FileIcon extension={extension} size={size} />
            {extension}
          </Flex>
        ))}
      </Grid>
    </div>
  ),
}
