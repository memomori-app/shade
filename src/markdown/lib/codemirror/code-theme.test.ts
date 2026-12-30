import { afterEach, expect, test } from 'vitest'
import { LanguageDescription } from '@codemirror/language'
import { languages } from '@codemirror/language-data'
import { EditorView } from '@codemirror/view'
import { createExtensions } from '@memomori-app/shade/markdown/lib/codemirror/base-extensions'
import {
  codeThemeCompartment,
  codeThemeExtension,
} from '@memomori-app/shade/markdown/lib/codemirror/code-theme'
import { defaultEditorPreferences } from '@memomori-app/shade/markdown/state/domain/editor-preferences'

afterEach(() => {
  document.body.innerHTML = ''
})

test.each(['light', 'dark'] as const)(
  'the editor and its gutters have the color of the page in the %s theme',
  (scheme) => {
    document.body.style.setProperty('--theme-surface', 'rgb(1, 2, 3)')
    const view = new EditorView({
      doc: 'one two',
      parent: document.body,
      extensions: createExtensions({
        ...defaultEditorPreferences,
        lineNumber: true,
      }),
    })
    view.dispatch({
      effects: codeThemeCompartment.reconfigure(codeThemeExtension(scheme)),
    })

    const gutters = view.dom.querySelector('.cm-gutters')!
    expect(getComputedStyle(view.dom).backgroundColor).toBe('rgb(1, 2, 3)')
    expect(getComputedStyle(gutters).backgroundColor).toBe('rgb(1, 2, 3)')
    view.destroy()
    document.body.style.removeProperty('--theme-surface')
  },
)

test.each(['light', 'dark'] as const)(
  'the active line lets the selection drawn behind it show in the %s theme',
  (scheme) => {
    const view = new EditorView({
      doc: 'one two',
      parent: document.body,
      extensions: createExtensions(defaultEditorPreferences),
    })
    view.dispatch({
      effects: codeThemeCompartment.reconfigure(codeThemeExtension(scheme)),
    })

    const line = view.dom.querySelector('.cm-activeLine')!
    const [, alpha] = getComputedStyle(line).backgroundColor.match(
      /^rgba\(.*, ([\d.]+)\)$/,
    ) ?? [null, '1']
    expect(Number(alpha)).toBeLessThan(0.5)
    view.destroy()
  },
)

test('code in the editor has the colors that Charon gives it in a rendered note', async () => {
  const javascript = await LanguageDescription.matchLanguageName(
    languages,
    'js',
  )!.load()
  document.body.style.setProperty('--charon-code-keyword', 'rgb(1, 2, 3)')
  document.body.style.setProperty('--charon-code-string', 'rgb(4, 5, 6)')
  const view = new EditorView({
    doc: "const name = 'Aiko'",
    parent: document.body,
    extensions: [javascript, codeThemeExtension('light')],
  })
  const colorOf = (text: string) =>
    getComputedStyle(
      [...view.dom.querySelectorAll('.cm-line span')].find(
        (span) => span.textContent === text,
      )!,
    ).color

  expect(colorOf('const')).toBe('rgb(1, 2, 3)')
  expect(colorOf("'Aiko'")).toBe('rgb(4, 5, 6)')
  view.destroy()
  document.body.style.removeProperty('--charon-code-keyword')
  document.body.style.removeProperty('--charon-code-string')
})
