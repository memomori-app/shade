export type Shortcut<Group extends string = string> = {
  keys: readonly string[]
  label: string
  group: Group
  scope?: 'focus'
  typing?: true
  unlisted?: true
}

export type Keybindings<Id extends string = string> = Partial<
  Record<Id, readonly string[]>
>

export type ListedShortcut<
  Id extends string = string,
  Group extends string = string,
> = Shortcut<Group> & { id: Id }

export const MAX_KEYS = 4

let custom: Keybindings = {}
const listeners = new Set<() => void>()

export function keybindings(): Keybindings {
  return custom
}

export function setKeybindings(next: Keybindings) {
  if (next === custom) return
  custom = next
  for (const listener of listeners) listener()
}

export function subscribeKeybindings(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function sameCombo(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase()
}

function sameKeys(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((combo, index) => combo === b[index])
}

type Combo = { modifiers: string[]; key: string }

const MODIFIERS = ['Mod', 'Shift', 'Alt']

function parseCombo(combo: string): Combo | null {
  const split = combo.length > 1 ? combo.lastIndexOf('-', combo.length - 2) : -1
  const key = combo.slice(split + 1)
  const modifiers = split < 0 ? [] : combo.slice(0, split).split('-')
  if (key.length !== 1 && !/^[A-Z][A-Za-z0-9]+$/.test(key)) return null
  if (!modifiers.every((part) => MODIFIERS.includes(part))) return null
  if (new Set(modifiers).size !== modifiers.length) return null
  return { modifiers, key }
}

export type KeyEventLike = Pick<
  KeyboardEvent,
  'key' | 'code' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'
>

function matchesKeys(event: KeyEventLike, keys: string): boolean {
  const combo = parseCombo(keys)
  if (!combo) return false
  const { modifiers, key } = combo
  if ((event.ctrlKey || event.metaKey) !== modifiers.includes('Mod'))
    return false
  if (event.altKey !== modifiers.includes('Alt')) return false
  const digit = shiftedDigit(event)
  const isDigit = /^\d$/.test(key)
  if (isSymbol(key) && !(isDigit && modifiers.includes('Shift'))) {
    if (event.key === key) return true
    if (!isDigit) return false
  }
  return (
    event.shiftKey === modifiers.includes('Shift') &&
    (digit ?? pressedKey(event)) === key.toLowerCase()
  )
}

function shiftedDigit(event: KeyEventLike): string | null {
  const typesSymbol = event.altKey
    ? event.metaKey
    : event.shiftKey && (event.ctrlKey || event.metaKey)
  return (typesSymbol && /^Digit(\d)$/.exec(event.code)?.[1]) || null
}

function pressedKey(event: KeyEventLike): string {
  if (event.altKey && /^Key[A-Z]$/.test(event.code))
    return event.code.slice(3).toLowerCase()
  return event.key.toLowerCase()
}

function isSymbol(key: string): boolean {
  return key.length === 1 && key.toLowerCase() === key.toUpperCase()
}

const typesCharacter = (key: string, modified: boolean) =>
  !modified && !/^F\d+$/.test(key)

export function typesText(event: KeyEventLike): boolean {
  return typesCharacter(
    event.key,
    event.ctrlKey || event.metaKey || event.altKey,
  )
}

const MODIFIER_KEYS = new Set([
  'Control',
  'Meta',
  'Shift',
  'Alt',
  'AltGraph',
  'CapsLock',
  'Fn',
  'OS',
  'Dead',
  'Unidentified',
  'Process',
])

export function comboFromEvent(event: KeyEventLike): string | null {
  if (MODIFIER_KEYS.has(event.key)) return null
  const digit = shiftedDigit(event)
  const key = digit ?? (isSymbol(event.key) ? event.key : pressedKey(event))
  if (!key) return null
  const named = key.length > 1 ? event.key : key
  const modifiers = [
    event.ctrlKey || event.metaKey ? 'Mod' : null,
    event.shiftKey && (digit || !isSymbol(event.key)) ? 'Shift' : null,
    event.altKey ? 'Alt' : null,
  ].filter((part) => part !== null)
  return [...modifiers, named].join('-')
}

const BROWSER_KEYS = [
  'Tab',
  'Shift-Tab',
  'Mod-w',
  'Mod-Shift-w',
  'Mod-t',
  'Mod-Shift-t',
  'Mod-n',
  'Mod-Shift-n',
  'Mod-q',
  'Mod-Tab',
  'Mod-Shift-Tab',
]

export type ComboProblem = 'reserved' | 'types'

const IS_APPLE = /Mac|iPhone|iPad|iPod/.test(
  globalThis.navigator?.platform ?? '',
)

const KEY_NAMES: Record<string, string> = {
  Mod: 'Ctrl',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Escape: 'Esc',
  Delete: 'Del',
  ' ': 'Space',
}

const APPLE_KEY_NAMES: Record<string, string> = {
  ...KEY_NAMES,
  Mod: '⌘',
  Shift: '⇧',
  Alt: '⌥',
  Delete: '⌦',
  Backspace: '⌫',
}

export function shortcutKeys(keys: string, apple = IS_APPLE): string[] {
  const names = apple ? APPLE_KEY_NAMES : KEY_NAMES
  const combo = parseCombo(keys)
  if (!combo) return [keys]
  return [...combo.modifiers, combo.key].map(
    (part) => names[part] ?? (part.length === 1 ? part.toUpperCase() : part),
  )
}

export function withKeys(
  label: string,
  combo: string | undefined,
  apple = IS_APPLE,
): string {
  if (!combo) return label
  return `${label} (${shortcutKeys(combo, apple).join(apple ? '' : '+')})`
}

export function createShortcuts<Id extends string, Group extends string>({
  groups,
  shortcuts,
  reserved = BROWSER_KEYS,
  reservedBy = 'The browser',
}: {
  groups: readonly Group[]
  shortcuts: Record<Id, Shortcut<Group>>
  reserved?: readonly string[]
  reservedBy?: string
}) {
  const ids = Object.keys(shortcuts) as Id[]
  const reservedKeys = new Set(reserved.map((combo) => combo.toLowerCase()))

  function isShortcutId(value: string): value is Id {
    return Object.hasOwn(shortcuts, value)
  }

  function listedShortcuts(group: Group): ListedShortcut<Id, Group>[] {
    return ids
      .filter((id) => shortcuts[id].group === group && !shortcuts[id].unlisted)
      .map((id) => ({ ...shortcuts[id], id }))
  }

  function shortcutBinding(
    id: Id,
    bindings: Keybindings<Id> = keybindings() as Keybindings<Id>,
  ): readonly string[] {
    return bindings[id] ?? shortcuts[id].keys
  }

  function normalizeKeybindings(value: unknown): Keybindings<Id> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
    const bindings: Keybindings<Id> = {}
    for (const [id, keys] of Object.entries(value)) {
      if (!isShortcutId(id) || shortcuts[id].unlisted || !Array.isArray(keys))
        continue
      const valid = keys.filter(
        (combo): combo is string =>
          typeof combo === 'string' && parseCombo(combo) !== null,
      )
      bindings[id] = [...new Set(valid)].slice(0, MAX_KEYS)
    }
    const chosen = Object.keys(bindings) as Id[]
    for (const id of ids) {
      if (bindings[id] || shortcuts[id].unlisted) continue
      const free = shortcuts[id].keys.filter(
        (combo) =>
          !chosen.some(
            (other) =>
              shortcuts[other].scope === shortcuts[id].scope &&
              bindings[other]!.some((keys) => sameCombo(keys, combo)),
          ),
      )
      if (free.length < shortcuts[id].keys.length) bindings[id] = free
    }
    return bindings
  }

  function sameKeybindings(a: Keybindings<Id>, b: Keybindings<Id>): boolean {
    return ids.every((id) =>
      sameKeys(shortcutBinding(id, a), shortcutBinding(id, b)),
    )
  }

  function bindShortcut(
    bindings: Keybindings<Id>,
    id: Id,
    keys: readonly string[],
  ): Keybindings<Id> {
    const next = { ...bindings }
    if (sameKeys(keys, shortcuts[id].keys)) delete next[id]
    else next[id] = keys
    return next
  }

  function shortcutConflicts(
    bindings: Keybindings<Id>,
    id: Id,
    combo: string,
  ): Id[] {
    return ids.filter(
      (other) =>
        other !== id &&
        shortcuts[other].scope === shortcuts[id].scope &&
        shortcutBinding(other, bindings).some((keys) => sameCombo(keys, combo)),
    )
  }

  function setShortcutKey(
    bindings: Keybindings<Id>,
    id: Id,
    combo: string,
  ): { bindings: Keybindings<Id>; movedFrom: Id[] } {
    const movedFrom = shortcutConflicts(bindings, id, combo)
    let next = bindings
    for (const other of movedFrom)
      next = bindShortcut(
        next,
        other,
        shortcutBinding(other, next).filter((keys) => !sameCombo(keys, combo)),
      )
    return { bindings: bindShortcut(next, id, [combo]), movedFrom }
  }

  function matchesShortcut(event: KeyEventLike, id: Id): boolean {
    return shortcutBinding(id).some((keys) => matchesKeys(event, keys))
  }

  function shortcutFor(event: KeyEventLike): Id | undefined {
    return ids.find((id) => matchesShortcut(event, id))
  }

  function comboProblem(id: Id, combo: string): ComboProblem | null {
    if (reservedKeys.has(combo.toLowerCase())) return 'reserved'
    const parsed = parseCombo(combo)
    if (!parsed) return 'reserved'
    const modified =
      parsed.modifiers.includes('Mod') || parsed.modifiers.includes('Alt')
    if (shortcuts[id].typing && typesCharacter(parsed.key, modified))
      return 'types'
    return null
  }

  function withShortcut(
    label: string,
    id: Id,
    bindings: Keybindings<Id> = keybindings() as Keybindings<Id>,
    apple = IS_APPLE,
  ): string {
    return withKeys(label, shortcutBinding(id, bindings)[0], apple)
  }

  return {
    shortcutGroups: groups,
    shortcuts,
    reservedBy,
    listedShortcuts,
    shortcutBinding,
    normalizeKeybindings,
    sameKeybindings,
    bindShortcut,
    shortcutConflicts,
    setShortcutKey,
    matchesShortcut,
    shortcutFor,
    comboProblem,
    withShortcut,
  }
}

export type ShortcutRegistry<
  Id extends string = string,
  Group extends string = string,
> = ReturnType<typeof createShortcuts<Id, Group>>

let provided: ShortcutRegistry | null = null

export function provideShortcuts<Id extends string, Group extends string>(
  registry: ShortcutRegistry<Id, Group> | null,
) {
  provided = registry as unknown as ShortcutRegistry | null
}

export function createComponentShortcuts<
  Id extends string,
  Group extends string,
>(
  options: Parameters<typeof createShortcuts<Id, Group>>[0],
): Pick<ShortcutRegistry<Id, Group>, 'matchesShortcut' | 'shortcutBinding'> {
  const own = createShortcuts(options)
  const registryOf = (id: Id) =>
    provided && Object.hasOwn(provided.shortcuts, id)
      ? (provided as unknown as typeof own)
      : own
  return {
    matchesShortcut: (event, id) => registryOf(id).matchesShortcut(event, id),
    shortcutBinding: (id, bindings) =>
      registryOf(id).shortcutBinding(id, bindings),
  }
}
