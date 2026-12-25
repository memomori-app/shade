import { EditorView } from '@codemirror/view'
import { Compartment, type Extension } from '@codemirror/state'
import { LanguageDescription } from '@codemirror/language'
import type { EditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'
import {
  autoCloseTagExtension,
  createBaseExtensions,
} from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import { languages } from '@memomori-app/shade/markdown/lib/codemirror/languages'
import { getBaseName } from '@memomori-app/shade/core/utils/path'

const languageCompartment = new Compartment()

export function createCodeExtensions(
  preferences: EditorPreferences,
  {
    contentPaddingBottom,
    readOnly = false,
  }: { contentPaddingBottom?: string; readOnly?: boolean } = {},
): Extension[] {
  return [
    ...createBaseExtensions(preferences, { contentPaddingBottom, readOnly }),
    autoCloseTagExtension(),
    languageCompartment.of([]),
  ]
}

const latestFile = new WeakMap<EditorView, string>()

export async function configureLanguage(view: EditorView, filename: string) {
  latestFile.set(view, filename)
  const language = LanguageDescription.matchFilename(
    languages,
    getBaseName(filename),
  )
  const support = language ? await language.load() : []
  if (latestFile.get(view) !== filename) return
  view.dispatch({ effects: languageCompartment.reconfigure(support) })
}
