import { afterEach, expect, test } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { highlightMatch } from '@memomori-app/shade/core/components/atoms/highlight-match'

afterEach(cleanup)

test('each searched word is marked as plain text, not as a pattern', () => {
  const { container } = render(
    <p>{highlightMatch('<b>A.b a+b', ['a+B', '.'])}</p>,
  )

  expect(container.textContent).toBe('<b>A.b a+b')
  const marked = [...container.querySelectorAll('mark')]
  expect(marked.map((mark) => mark.textContent)).toEqual(['.', 'a+b'])
})
