import type { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@memomori-app/shade/core/components/atoms/dialog'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'
import { Text } from '@memomori-app/shade/core/components/atoms/text'
import { ShortcutKeys } from '@memomori-app/shade/core/components/molecules/shortcut-keys'
import { useKeybindings } from '@memomori-app/shade/core/hooks/use-keybindings'
import type {
  Keybindings,
  ShortcutRegistry,
} from '@memomori-app/shade/core/lib/shortcuts'

export function ShortcutsDialog<Id extends string, Group extends string>({
  registry,
  open,
  onClose,
  children,
}: {
  registry: ShortcutRegistry<Id, Group>
  open: boolean
  onClose: () => void
  children?: ReactNode
}) {
  const bindings = useKeybindings() as Keybindings<Id>

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent>
        <DialogTitle>Shortcuts</DialogTitle>
        <div className="flex flex-col gap-5 max-h-[70vh] overflow-y-auto">
          {registry.shortcutGroups.map((group) => (
            <Stack as="section" key={group} gap={1} aria-label={group}>
              <Text as="h3" variant="overline">
                {group}
              </Text>
              <dl className="text-sm">
                {registry.listedShortcuts(group).map(({ id, label }) => {
                  const keys = registry.shortcutBinding(id, bindings)
                  if (keys.length === 0) return null
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between gap-4 py-1"
                    >
                      <dt>{label}</dt>
                      <dd>
                        <ShortcutKeys keys={keys} />
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </Stack>
          ))}
        </div>
        {children}
      </DialogContent>
    </Dialog>
  )
}
