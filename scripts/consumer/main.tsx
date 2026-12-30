import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Button } from '@memomori-app/shade/core/components/atoms/button'
import CodeEditor from '@memomori-app/shade/markdown/components/atoms/code-editor'
import { ConfirmDialog } from '@memomori-app/shade/core/components/molecules/confirm-dialog'
import { CsvTable } from '@memomori-app/shade/file/components/organisms/csv-table'
import { EditorContextMenu } from '@memomori-app/shade/markdown/components/organisms/editor-context-menu'
import { FileListing } from '@memomori-app/shade/file/components/organisms/file-listing'
import {
  createThemes,
  darkTheme,
  lightTheme,
} from '@memomori-app/shade/core/lib/theme'
import { ToastProvider } from '@memomori-app/shade/core/state/contexts/toast-context'
import './style.css'

export const parts = [CodeEditor, CsvTable, EditorContextMenu, FileListing]

createThemes({
  themes: [lightTheme, darkTheme],
  storageKey: 'theme',
}).startTheme()

createRoot(document.body).render(
  <StrictMode>
    <ToastProvider>
      <Button size="sm">Save</Button>
      <ConfirmDialog
        open
        title="Delete the note?"
        description="You cannot undo this."
        onClose={() => {}}
        onConfirm={() => {}}
      />
    </ToastProvider>
  </StrictMode>,
)
