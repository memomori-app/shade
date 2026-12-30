export type EditorCommand =
  | 'undo'
  | 'redo'
  | 'bold'
  | 'italic'
  | 'strikethrough'
  | 'highlight'
  | 'inlineCode'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'numberedList'
  | 'taskList'
  | 'quote'
  | 'codeBlock'
  | 'divider'
  | 'link'
  | 'image'
  | 'wikilink'
  | 'embed'

export type TableCommand =
  | 'insertRowAbove'
  | 'insertRowBelow'
  | 'moveRowUp'
  | 'moveRowDown'
  | 'deleteRow'
  | 'insertColumnLeft'
  | 'insertColumnRight'
  | 'moveColumnLeft'
  | 'moveColumnRight'
  | 'alignLeft'
  | 'alignCenter'
  | 'alignRight'
  | 'deleteColumn'

export type TableAxis = 'row' | 'column'

export type PageSettings = {
  colorScheme: 'light' | 'dark'
  colors: Record<string, string>
  label: string
  live: boolean
  readOnly: boolean
  tableMenu: boolean
}

export type ToPage =
  | { type: 'settings'; settings: PageSettings }
  | { type: 'document'; fileId: string; doc: string; replaces?: string }
  | { type: 'command'; command: EditorCommand | TableCommand }
  | { type: 'insert'; text: string }
  | { type: 'focus' }
  | { type: 'blur' }
  | { type: 'image'; path: string; url: string | null }

export type FromPage =
  | { type: 'ready' }
  | { type: 'change'; fileId: string; doc: string }
  | { type: 'link'; source: string; href: string | null }
  | { type: 'property'; path: string; value: string }
  | { type: 'tableMenu'; axis: TableAxis }
  | { type: 'focus'; focused: boolean }
  | { type: 'image'; path: string }
