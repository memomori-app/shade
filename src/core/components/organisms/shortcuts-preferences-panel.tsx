import { useState } from 'react'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import { SettingsGroup } from '@memomori-app/shade/core/components/molecules/settings-group'
import { ShortcutBindingRow } from '@memomori-app/shade/core/components/molecules/shortcut-binding-row'
import {
  shortcutKeys,
  type Keybindings,
  type ShortcutRegistry,
} from '@memomori-app/shade/core/lib/shortcuts'
import { Stack } from '@memomori-app/shade/core/components/atoms/stack'

type Notice<Id extends string> = {
  id: Id
  text: string
  undo?: { before: Keybindings<Id>; after: Keybindings<Id> }
}

function keyNames(combo: string): string {
  return shortcutKeys(combo).join(' ')
}

export function ShortcutsPreferencesPanel<
  Id extends string,
  Group extends string,
>({
  registry,
  bindings,
  onChange,
}: {
  registry: ShortcutRegistry<Id, Group>
  bindings: Keybindings<Id>
  onChange: (bindings: Keybindings<Id>) => void
}) {
  const {
    bindShortcut,
    comboProblem,
    listedShortcuts,
    reservedBy,
    sameKeybindings,
    setShortcutKey,
    shortcutBinding,
    shortcutGroups,
    shortcuts,
  } = registry
  const [notice, setNotice] = useState<Notice<Id> | null>(null)
  const [recordingId, setRecordingId] = useState<Id | null>(null)

  function record(id: Id, combo: string) {
    const problem = comboProblem(id, combo)
    if (problem === 'reserved') {
      setNotice({
        id,
        text: `${reservedBy} keeps ${keyNames(combo)} for itself.`,
      })
      return
    }
    if (problem === 'types') {
      setNotice({
        id,
        text: `This works while you type, so it needs ${keyNames('Mod')} or ${keyNames('Alt')}.`,
      })
      return
    }
    const next = setShortcutKey(bindings, id, combo)
    setNotice(
      next.movedFrom.length > 0
        ? {
            id,
            text: `Took ${keyNames(combo)} from ${next.movedFrom
              .map((other) => shortcuts[other].label)
              .join(', ')}.`,
            undo: { before: bindings, after: next.bindings },
          }
        : null,
    )
    onChange(next.bindings)
  }

  function change(next: Keybindings<Id>) {
    setNotice(null)
    onChange(next)
  }

  return (
    <Stack gap={12}>
      {shortcutGroups.map((group) => {
        const listed = listedShortcuts(group)
        const changed = listed.filter(({ id }) => id in bindings)
        return (
          <SettingsGroup
            key={group}
            title={group}
            action={
              changed.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  tone="muted"
                  edge="end"
                  aria-label={`Reset ${group} shortcuts`}
                  onClick={() => {
                    const next = { ...bindings }
                    for (const { id } of changed) delete next[id]
                    change(next)
                  }}
                >
                  Reset
                </Button>
              )
            }
          >
            {listed.map(({ id, label, keys: defaults }) => {
              const shown = notice?.id === id ? notice : undefined
              const undo =
                shown?.undo && sameKeybindings(bindings, shown.undo.after)
                  ? shown.undo.before
                  : undefined
              return (
                <ShortcutBindingRow
                  key={id}
                  label={label}
                  keys={shortcutBinding(id, bindings)}
                  defaults={defaults}
                  message={shown?.text}
                  recording={recordingId === id}
                  onRecordingChange={(recording) =>
                    setRecordingId((current) => {
                      if (recording) return id
                      return current === id ? null : current
                    })
                  }
                  onRecord={(combo) => record(id, combo)}
                  onReset={() => change(bindShortcut(bindings, id, defaults))}
                  onUndo={undo && (() => change(undo))}
                />
              )
            })}
          </SettingsGroup>
        )
      })}
      {Object.keys(bindings).length > 0 && (
        <div>
          <Button variant="outline" size="sm" onClick={() => change({})}>
            Reset all
          </Button>
        </div>
      )}
    </Stack>
  )
}
