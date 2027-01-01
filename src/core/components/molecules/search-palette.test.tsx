import '../../../../test-styles.css'
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { SearchPalette } from '@memomori-app/shade/core/components/molecules/search-palette'
import { fakeVisualViewport } from '@memomori-app/shade/core/test-fixtures/keyboard'

test('the whole palette stays above an on-screen keyboard', () => {
  const viewport = fakeVisualViewport()
  render(
    <SearchPalette label="Search" open onClose={() => {}}>
      <ul className="min-h-0 overflow-y-auto">
        {Array.from({ length: 60 }, (_, index) => (
          <li key={index}>Note {index}</li>
        ))}
      </ul>
    </SearchPalette>,
  )
  const palette = screen.getByRole('dialog')

  viewport.set({ height: 350 })

  expect(palette.offsetParent!.getBoundingClientRect().bottom).toBe(350)
  expect(palette.offsetTop + palette.offsetHeight).toBeLessThanOrEqual(350)
})
