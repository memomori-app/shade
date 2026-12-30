import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { Flex } from '@memomori-app/shade/core/components/atoms/flex'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'

export function InlineConfirm({
  title,
  description,
  confirmLabel,
  destructive = false,
  pending,
  onConfirm,
  onClose,
}: {
  title: string
  description: string
  confirmLabel: string
  destructive?: boolean
  pending: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Stack role="group" aria-label={title} gap={3}>
      <Stack gap={1}>
        <Text strong>{title}</Text>
        <Text variant="description">{description}</Text>
      </Stack>
      <Flex gap={2} wrap>
        <Button
          size="sm"
          variant={destructive ? 'destructive' : 'default'}
          pending={pending}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
        <Button size="sm" variant="ghost" disabled={pending} onClick={onClose}>
          Cancel
        </Button>
      </Flex>
    </Stack>
  )
}
