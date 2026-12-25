import { Compartment, Prec, type Extension } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { githubDarkInit, githubLightInit } from '@uiw/codemirror-theme-github'
import { getColorScheme } from '@memomori-app/shade/core/lib/theme'

export const codeThemeCompartment = new Compartment()

const PAGE_COLOR = {
  background: 'var(--theme-surface)',
  gutterBackground: 'var(--theme-surface)',
}

const lightTheme = createCodeThemeExtension(false)
const darkTheme = createCodeThemeExtension(true)

export function codeThemeExtension(colorScheme = getColorScheme()): Extension {
  return colorScheme === 'dark' ? darkTheme : lightTheme
}

function createCodeThemeExtension(dark: boolean): Extension {
  return [
    (dark ? githubDarkInit : githubLightInit)({ settings: PAGE_COLOR }),
    Prec.high(
      EditorView.theme({
        '.cm-lineNumbers .cm-gutterElement': {
          color: dark ? '#8b949e' : '#6e7781',
        },
        '.cm-lineNumbers .cm-activeLineGutter': {
          color: dark ? '#c9d1d9' : '#24292f',
        },
        '.cm-activeLine': {
          backgroundColor: dark
            ? 'rgba(177, 186, 196, 0.06)'
            : 'rgba(124, 58, 237, 0.07)',
        },
        '.cm-cursor, .cm-dropCursor': {
          borderLeftColor: dark ? '#c9d1d9' : '#24292f',
        },
      }),
    ),
  ]
}
