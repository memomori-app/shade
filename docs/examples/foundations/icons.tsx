import { FileText, Folder, Pencil, Search, Trash2 } from 'lucide-react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { IconButton } from '@memomori-app/shade/core/components/atoms/icon-button'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

const sizes = [14, 16, 20, 48]

export default function Icons() {
  return (
    <Stack align="center" gap={6}>
      <Flex align="end" gap={6}>
        {sizes.map((size) => (
          <FileText key={size} size={size} />
        ))}
      </Flex>
      <Flex align="center" gap={2} wrap>
        <Button variant="outline" icon={<Folder />}>
          New folder
        </Button>
        <IconButton label="Search">
          <Search />
        </IconButton>
        <IconButton label="Rename">
          <Pencil />
        </IconButton>
        <IconButton label="Delete" tone="danger">
          <Trash2 />
        </IconButton>
      </Flex>
    </Stack>
  )
}
