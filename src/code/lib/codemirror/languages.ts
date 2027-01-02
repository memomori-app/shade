import { LanguageDescription } from '@codemirror/language'
import type { Extension } from '@codemirror/state'
import { languages as builtinLanguages } from '@codemirror/language-data'
import { getBaseName } from '@memomori-app/shade/core/utils/path'

function sameAs(name: string, extension: string, builtin: string) {
  return LanguageDescription.of({
    name,
    extensions: [extension],
    load: () =>
      LanguageDescription.matchLanguageName(builtinLanguages, builtin)!.load(),
  })
}

const extraLanguages: LanguageDescription[] = [
  sameAs('GeoJSON', 'geojson', 'JSON'),
  sameAs('GPX', 'gpx', 'XML'),
  sameAs('Jupyter notebook', 'ipynb', 'JSON'),
  sameAs('JSON Canvas', 'canvas', 'JSON'),
  LanguageDescription.of({
    name: 'Elixir',
    extensions: ['ex', 'exs', 'heex'],
    load: async () => (await import('codemirror-lang-elixir')).elixir(),
  }),
  LanguageDescription.of({
    name: 'LaTeX',
    alias: ['tex'],
    extensions: ['tex', 'latex', 'sty', 'cls'],
    load: async () => (await import('codemirror-lang-latex')).latex(),
  }),
  LanguageDescription.of({
    name: 'Nix',
    extensions: ['nix'],
    load: async () => (await import('@replit/codemirror-lang-nix')).nix(),
  }),
  LanguageDescription.of({
    name: 'R',
    alias: ['rscript'],
    extensions: ['r', 'R'],
    load: async () => (await import('codemirror-lang-r')).r(),
  }),
  LanguageDescription.of({
    name: 'Solidity',
    alias: ['sol'],
    extensions: ['sol'],
    load: async () =>
      (await import('@replit/codemirror-lang-solidity')).solidity,
  }),
  LanguageDescription.of({
    name: 'Svelte',
    extensions: ['svelte'],
    load: async () => (await import('@replit/codemirror-lang-svelte')).svelte(),
  }),
  LanguageDescription.of({
    name: 'WGSL',
    extensions: ['wgsl'],
    load: async () => (await import('@iizukak/codemirror-lang-wgsl')).wgsl(),
  }),
]

export const languages = [...extraLanguages, ...builtinLanguages]

export function matchCodeLanguage(name: string) {
  return (
    LanguageDescription.matchLanguageName(languages, name, false) ??
    LanguageDescription.matchLanguageName(builtinLanguages, name, true)
  )
}

export const NO_LANGUAGE: Extension = []

export async function loadLanguage(fileName = ''): Promise<Extension> {
  const language = LanguageDescription.matchFilename(
    languages,
    getBaseName(fileName),
  )
  return language ? language.load() : NO_LANGUAGE
}
