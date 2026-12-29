import { render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { SearchInput } from '@memomori-app/shade/core/components/molecules/search-input'

function setup(props: Partial<Parameters<typeof SearchInput>[0]> = {}) {
  const onChange = vi.fn()
  const utils = render(
    <SearchInput
      label="Search files"
      value=""
      onChange={onChange}
      {...props}
    />,
  )
  return { onChange, input: screen.getByRole('textbox'), ...utils }
}

describe('SearchInput', () => {
  test('takes focus as soon as it renders', () => {
    const { input } = setup()

    expect(document.activeElement).toBe(input)
  })
})
