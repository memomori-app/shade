import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import {
  BreadcrumbPage,
  Breadcrumbs,
} from '@memomori-app/shade/core/components/molecules/breadcrumbs'
import '../../../../.storybook/styles.css'

const path = [
  { label: 'Files', href: '/' },
  { label: 'projects', href: '/projects' },
]

test('the current page is marked and is not a link', () => {
  render(
    <Breadcrumbs path={path}>
      <BreadcrumbPage>garden</BreadcrumbPage>
    </Breadcrumbs>,
  )

  expect(screen.getByText('garden').getAttribute('aria-current')).toBe('page')
  expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
    'Files',
    'projects',
  ])
})

test('pressing a crumb prefetches it before the click lands', () => {
  const onPrefetch = vi.fn()
  render(<Breadcrumbs path={[{ ...path[0], onPrefetch }]} />)

  fireEvent.pointerDown(screen.getByRole('link', { name: 'Files' }))

  expect(onPrefetch).toHaveBeenCalledOnce()
})

test('a crumb with a directory takes drops and opens under a held drag', () => {
  render(<Breadcrumbs path={[{ ...path[0], directory: '' }, path[1]]} />)

  const [files, projects] = screen.getAllByRole('link')
  expect(files.dataset).toMatchObject({ dropDirectory: '', dropOpen: '' })
  expect(projects.dataset.dropDirectory).toBeUndefined()
})

test('a crumb keeps its element when its href changes under it', () => {
  const { rerender } = render(<Breadcrumbs path={path} />)
  const before = screen.getByText('projects')

  rerender(<Breadcrumbs path={[path[0], { ...path[1], href: '/dir-1' }]} />)

  expect(screen.getByText('projects')).toBe(before)
})
