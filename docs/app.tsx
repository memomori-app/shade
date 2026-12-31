import { ToastProvider } from '@memomori-app/shade/core/state/contexts/toast-context'
import { RowSheetProvider } from '@memomori-app/shade/file/components/organisms/row-sheet-provider'
import { Shell } from './components/shell.tsx'
import { Router } from './lib/router.tsx'

export function App({ path }: { path: string }) {
  return (
    <ToastProvider>
      <RowSheetProvider scope={path}>
        <Router path={path}>
          <Shell />
        </Router>
      </RowSheetProvider>
    </ToastProvider>
  )
}
