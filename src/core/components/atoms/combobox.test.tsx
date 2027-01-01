import { useState } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { userEvent as user } from 'vitest/browser'
import { Combobox } from '@memomori-app/shade/core/components/atoms/combobox'

const options = [
  { value: 'fern', label: 'Fern' },
  { value: 'moss', label: 'Moss' },
  { value: 'ivy', label: 'Ivy', description: 'Sold out', disabled: true },
]

function Plants({
  onSubmit,
  searchable = false,
  onMore,
}: {
  onSubmit?: () => void
  searchable?: boolean
  onMore?: () => void
}) {
  const [plant, setPlant] = useState('fern')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.()
      }}
    >
      <Combobox
        aria-label="Plant"
        value={plant}
        options={options}
        onValueChange={setPlant}
        search={
          searchable
            ? { label: 'Search plants', empty: 'No plant by that name.' }
            : undefined
        }
        action={onMore && { label: 'More plants…', onClick: onMore }}
      />
    </form>
  )
}

const trigger = (shown: string) =>
  screen.getByRole('combobox', { name: `Plant: ${shown}` })

test('arrows and Enter pick an option without submitting the form around it', async () => {
  const onSubmit = vi.fn()
  render(<Plants onSubmit={onSubmit} />)

  await user.click(trigger('Fern'))
  await screen.findByRole('option', { name: 'Moss' })
  await user.keyboard('{ArrowDown}{Enter}')

  await waitFor(() => expect(trigger('Moss')).toBeTruthy())
  expect(onSubmit).not.toHaveBeenCalled()
})

test('a search narrows the options and says when none is left', async () => {
  render(<Plants searchable />)

  await user.click(trigger('Fern'))
  const search = await screen.findByRole('combobox', { name: 'Search plants' })
  await user.type(search, 'mo')
  expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
    'Moss',
  ])
  await user.type(search, 'x')
  expect(await screen.findByText('No plant by that name.')).toBeTruthy()
})

test('a disabled option shows its reason and cannot be picked', async () => {
  render(<Plants />)

  await user.click(trigger('Fern'))
  const ivy = await screen.findByRole('option', { name: /Ivy/ })
  expect(ivy.textContent).toContain('Sold out')
  fireEvent.click(ivy)

  expect(trigger('Fern')).toBeTruthy()
})

test('the action at the end closes the list and runs', async () => {
  const onMore = vi.fn()
  render(<Plants onMore={onMore} />)

  await user.click(trigger('Fern'))
  await user.click(await screen.findByRole('button', { name: 'More plants…' }))

  expect(onMore).toHaveBeenCalledOnce()
  await waitFor(() => expect(screen.queryByRole('option')).toBeNull())
})

test('options that arrive while the list is open are shown', async () => {
  const list = (names: string[]) => (
    <Combobox
      aria-label="Template"
      value="Blank"
      options={names.map((name) => ({ value: name, label: name }))}
      onValueChange={() => {}}
    />
  )
  const { rerender } = render(list(['Blank']))
  fireEvent.click(screen.getByRole('combobox'))
  await screen.findByRole('option', { name: 'Blank' })
  rerender(list(['Blank', 'Meeting']))
  await screen.findByRole('option', { name: 'Meeting' })
})
