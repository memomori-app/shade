import { expect, test } from 'vitest'
import { matchCodeLanguage } from '@memomori-app/shade/markdown/lib/codemirror/languages'

test('a fence name that only contains an extra language alias stays plain', () => {
  expect(matchCodeLanguage('console')).toBeNull()
  expect(matchCodeLanguage('unix')).toBeNull()
})

test('extra languages still answer to their own names', () => {
  expect(matchCodeLanguage('sol')?.name).toBe('Solidity')
  expect(matchCodeLanguage('nix')?.name).toBe('Nix')
  expect(matchCodeLanguage('Elixir')?.name).toBe('Elixir')
})

test('built-in languages keep their fuzzy match', () => {
  expect(matchCodeLanguage('shell-session')?.name).toBe('Shell')
  expect(matchCodeLanguage('ts')?.name).toBe('TypeScript')
})
