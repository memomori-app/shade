export type EditorPreferences = {
  vimMode: boolean
  vimEnterNewLine: boolean
  gutter: boolean
  lineNumber: boolean
  relativeNumber: boolean
  autoCloseTag: boolean
  lineWrapping: boolean
}

export const defaultEditorPreferences: EditorPreferences = {
  vimMode: false,
  vimEnterNewLine: true,
  gutter: false,
  lineNumber: false,
  relativeNumber: false,
  autoCloseTag: true,
  lineWrapping: false,
}
