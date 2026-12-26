import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { UploadProgress } from '@memomori-app/shade/file/components/organisms/upload-progress'
import type { UploadSummary } from '@memomori-app/shade/file/state/domain/upload'
import type { UploadEntry } from '@memomori-app/shade/file/state/domain/upload'

const running: UploadEntry[] = [
  {
    id: 1,
    fileName: 'photo.png',
    size: 1024,
    loaded: 128,
    status: 'uploading',
    error: null,
  },
]

const summary: UploadSummary = {
  total: 1,
  finished: 0,
  failed: 0,
  bytesTotal: 1024,
  bytesLoaded: 128,
  allDone: false,
  startedAt: Date.now(),
  halted: null,
}

function panel(current: UploadSummary = summary) {
  return (
    <UploadProgress
      entries={running}
      summary={current}
      onClose={() => {}}
      onCancel={() => {}}
      onRemove={() => {}}
      onRetryFailed={() => {}}
    />
  )
}

function renderPanel() {
  return render(panel())
}

describe('UploadProgress while an upload is running', () => {
  test('names the way out instead of leaving a bare chevron', () => {
    renderPanel()

    expect(screen.getByText('Minimize')).toBeDefined()
    expect(
      screen.getByRole('button', { name: 'Minimize' }).getAttribute('title'),
    ).toBe('Minimize')
  })
})

describe('UploadProgress across batches', () => {
  test('a minimized panel stays minimized while files join its batch and opens for the next batch', () => {
    const view = render(panel({ ...summary, startedAt: 1000 }))
    fireEvent.click(screen.getByRole('button', { name: 'Minimize' }))

    view.rerender(panel({ ...summary, startedAt: 1000, total: 2 }))
    expect(screen.getByRole('button', { name: 'Show uploads' })).toBeDefined()

    view.rerender(panel({ ...summary, startedAt: 2000 }))
    expect(screen.getByRole('button', { name: 'Minimize' })).toBeDefined()
  })
})
