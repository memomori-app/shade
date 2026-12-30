import { ScrollView } from 'react-native'
import { Button } from '@memomori-app/shade/native/components/atoms/button'
import { Dialog } from '@memomori-app/shade/native/components/atoms/dialog'
import { Stack } from '@memomori-app/shade/native/components/atoms/stack'
import { Text } from '@memomori-app/shade/native/components/atoms/text'

export function FileConflictDialog({
  open,
  names,
  title,
  description,
  cancelLabel,
  pending = false,
  onChoose,
  onSkip,
}: {
  open: boolean
  names: string[]
  title: string
  description: string
  cancelLabel: string
  pending?: boolean
  onChoose: (choice: 'rename' | 'replace' | null) => void
  onSkip?: () => void
}) {
  return (
    <Dialog
      open={open}
      title={title}
      description={description}
      onClose={() => {
        if (!pending) onChoose(null)
      }}
    >
      <ScrollView nestedScrollEnabled style={{ flexGrow: 0, maxHeight: 192 }}>
        {names.map((name, index) => (
          <Text key={index}>{name}</Text>
        ))}
      </ScrollView>
      <Stack gap={2}>
        <Button
          variant="outline"
          size="touch"
          disabled={pending}
          onPress={() => onChoose('rename')}
        >
          Keep both
        </Button>
        <Button
          variant="destructive"
          size="touch"
          disabled={pending}
          onPress={() => onChoose('replace')}
        >
          Replace
        </Button>
        {onSkip && (
          <Button
            variant="outline"
            size="touch"
            disabled={pending}
            onPress={onSkip}
          >
            Skip
          </Button>
        )}
        <Button
          variant="ghost"
          size="touch"
          disabled={pending}
          onPress={() => onChoose(null)}
        >
          {cancelLabel}
        </Button>
      </Stack>
    </Dialog>
  )
}
