import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { ShortcutsDialog } from '@memomori-app/shade/core/components/organisms/shortcuts-dialog'
import { createShortcuts } from '@memomori-app/shade/core/lib/shortcuts'

const shortcuts = createShortcuts({
  groups: ['General', 'Notes'],
  shortcuts: {
    search: { keys: ['Mod-p'], label: 'Search', group: 'General' },
    help: { keys: ['?'], label: 'Show shortcuts', group: 'General' },
    newNote: { keys: ['n'], label: 'New note', group: 'Notes' },
    remove: { keys: ['Delete', 'Backspace'], label: 'Delete', group: 'Notes' },
  },
})

export default function ShowShortcuts() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show shortcuts
      </Button>
      <ShortcutsDialog
        registry={shortcuts}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
