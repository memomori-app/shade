import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { FileListHeader } from '@memomori-app/shade/file/components/molecules/file-list-header'
import '../../../../.storybook/styles.css'

describe('FileListHeader', () => {
  test('the Size column has no sort control', () => {
    render(<FileListHeader onSort={() => {}} />)

    expect(screen.getByRole('button', { name: 'Name' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Size' })).toBeNull()
    expect(screen.getByText('Size').tagName).toBe('SPAN')
  })

  test('select-all reads indeterminate while only part of the list is selected', () => {
    render(
      <FileListHeader
        selecting
        allSelected={false}
        onToggleSelectAll={() => {}}
      />,
    )

    expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe(
      'mixed',
    )
  })

  test('select-all shows itself when the keyboard reaches it', () => {
    render(<FileListHeader onToggleSelectAll={() => {}} />)
    const checkbox = screen.getByRole('checkbox', { name: 'Select all' })

    checkbox.focus()

    expect(getComputedStyle(checkbox.parentElement!).opacity).toBe('1')
  })
})
