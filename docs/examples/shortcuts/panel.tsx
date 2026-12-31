import { useState } from 'react'
import { ShortcutsPreferencesPanel } from '@memomori-app/shade/core/components/organisms/shortcuts-preferences-panel'
import { createShortcuts } from '@memomori-app/shade/core/lib/shortcuts'

const shortcuts = createShortcuts({
  groups: ['Notes'],
  shortcuts: {
    newNote: { keys: ['n'], label: 'New note', group: 'Notes' },
    upload: { keys: ['u'], label: 'Upload a file', group: 'Notes' },
  },
})

export default function ChangeShortcuts() {
  const [bindings, setBindings] = useState({})

  return (
    <div className="w-full max-w-lg">
      <ShortcutsPreferencesPanel
        registry={shortcuts}
        bindings={bindings}
        onChange={setBindings}
      />
    </div>
  )
}
