export const editorCommands = [
  'undo',
  'redo',
  'bold',
  'italic',
  'strikethrough',
  'highlight',
  'inlineCode',
  'heading1',
  'heading2',
  'heading3',
  'bulletList',
  'numberedList',
  'taskList',
  'quote',
  'codeBlock',
  'divider',
  'link',
  'image',
  'wikilink',
  'embed',
] as const

export type EditorCommand = (typeof editorCommands)[number]

export type PageSettings = {
  colorScheme: 'light' | 'dark'
  colors: Record<string, string>
  label: string
  live: boolean
  readOnly: boolean
}

export type ToPage =
  | { type: 'settings'; settings: PageSettings }
  | { type: 'document'; fileId: string; doc: string; replaces?: string }
  | { type: 'command'; command: EditorCommand }
  | { type: 'insert'; text: string }
  | { type: 'focus' }
  | { type: 'blur' }
  | { type: 'image'; path: string; url: string | null }

export type FromPage =
  | { type: 'ready' }
  | { type: 'change'; fileId: string; doc: string }
  | { type: 'link'; source: string; href: string | null }
  | { type: 'property'; path: string; value: string }
  | { type: 'focus'; focused: boolean }
  | { type: 'image'; path: string }
