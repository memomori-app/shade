import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import {
  BreadcrumbPage,
  Breadcrumbs,
  CompactBreadcrumbs,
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

test('a crumb keeps its element when its href changes under it', () => {
  const { rerender } = render(<Breadcrumbs path={path} />)
  const before = screen.getByText('projects')

  rerender(<Breadcrumbs path={[path[0], { ...path[1], href: '/dir-1' }]} />)

  expect(screen.getByText('projects')).toBe(before)
})

test('a short folder keeps its whole name beside a long one, which shrinks instead', () => {
  render(
    <div style={{ display: 'flex', width: 200 }}>
      <CompactBreadcrumbs
        path={[
          { label: 'Work', href: '/work' },
          { label: 'client-projects-2026-acme-west', href: '/acme' },
        ]}
      />
    </div>,
  )

  const short = screen.getByText('Work')
  expect(short.scrollWidth).toBe(short.clientWidth)
  const [head] = screen
    .getByRole('link', { name: 'client-projects-2026-acme-west' })
    .querySelectorAll('[aria-hidden]')
  expect(head.scrollWidth).toBeGreaterThan(head.clientWidth)
})
