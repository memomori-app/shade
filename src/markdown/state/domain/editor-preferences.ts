import { defaultSidePanels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import type { SidePanels } from '@memomori-app/shade/markdown/state/domain/types'

export type EditorPreferences = {
  vimMode: boolean
  vimEnterNewLine: boolean
  gutter: boolean
  lineNumber: boolean
  relativeNumber: boolean
  autoCloseTag: boolean
  lineWrapping: boolean
  linkPreview: boolean
  toolbar: boolean
  sidePanels: SidePanels
}

export type EditorToggle = {
  [Key in keyof EditorPreferences]: EditorPreferences[Key] extends boolean
    ? Key
    : never
}[keyof EditorPreferences]

export const defaultEditorPreferences: EditorPreferences = {
  vimMode: false,
  vimEnterNewLine: true,
  gutter: false,
  lineNumber: false,
  relativeNumber: false,
  autoCloseTag: true,
  lineWrapping: false,
  linkPreview: true,
  toolbar: true,
  sidePanels: defaultSidePanels,
}
