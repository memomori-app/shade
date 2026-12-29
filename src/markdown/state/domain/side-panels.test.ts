import { expect, test } from 'vitest'
import {
  defaultSidePanels,
  normalizeSidePanels,
} from '@memomori-app/shade/markdown/state/domain/side-panels'

test('a stored choice is kept, and a section without a valid one takes its default', () => {
  expect(
    normalizeSidePanels({ outline: false, links: true, siblings: 'top' }),
  ).toEqual({ ...defaultSidePanels, outline: false, links: true })
})
