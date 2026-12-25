import { defaultSidePanels } from '@memomori-app/shade/markdown/state/domain/side-panels'
import type { SidePanelLayout } from '@memomori-app/shade/markdown/state/domain/types'

export type EditorPreferences = {
  vimMode: boolean
  vimEnterNewLine: boolean
  gutter: boolean
  lineNumber: boolean
  relativeNumber: boolean
  autoCloseTag: boolean
  lineWrapping: boolean
  disableSplitView: boolean
  syncScroll: boolean
  syncCursor: boolean
  highlightNodeOnScrollSync: boolean
  linkPreview: boolean
  sidePanels: SidePanelLayout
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
  disableSplitView: false,
  syncScroll: true,
  syncCursor: true,
  highlightNodeOnScrollSync: true,
  linkPreview: true,
  sidePanels: defaultSidePanels,
}
