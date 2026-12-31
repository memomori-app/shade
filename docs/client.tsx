import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './app.tsx'
import { loadPage } from './lib/pages.ts'
import { pageAt } from './lib/router.tsx'
import { startTheme } from './lib/theme.ts'
import './style.css'

startTheme()

const path = pageAt(location)
const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App path={path} />
  </StrictMode>
)

void loadPage(path).then(() => {
  if (root.firstElementChild) hydrateRoot(root, app)
  else createRoot(root).render(app)
})
