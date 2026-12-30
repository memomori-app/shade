import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { expect, test, vi } from 'vitest'
import { TableMenu } from '@memomori-app/shade/native/components/organisms/table-menu'
import { tableTools } from '@memomori-app/shade/native/lib/table-tools'
import { ThemeProvider } from '@memomori-app/shade/native/state/contexts/theme-context'

test('a chosen action runs in the editor, which takes the focus back', async () => {
  const editor = {
    run: vi.fn(),
    insert: vi.fn(),
    focus: vi.fn(),
    blur: vi.fn(),
  }
  const menu = (axis: 'column' | null) => (
    <SafeAreaProvider>
      <ThemeProvider>
        <TableMenu
          axis={axis}
          editorRef={{ current: editor }}
          rowTitle="Row"
          columnTitle="Column"
          row={[[tableTools.deleteRow]]}
          column={[[tableTools.alignRight]]}
          onClose={() => rerender(menu(null))}
        />
      </ThemeProvider>
    </SafeAreaProvider>
  )
  const { rerender } = render(menu('column'))
  expect(screen.queryByRole('button', { name: 'Delete row' })).toBeNull()
  fireEvent.click(await screen.findByRole('button', { name: 'Align right' }))

  await waitFor(() =>
    expect(editor.run).toHaveBeenCalledExactlyOnceWith('alignRight'),
  )
  expect(editor.focus).toHaveBeenCalledOnce()
})
