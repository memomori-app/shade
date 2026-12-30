import { createRoot } from 'react-dom/client'
import { Editor } from '@memomori-app/shade/editor-page/editor'
import './styles.css'

createRoot(document.getElementById('editor')!).render(<Editor />)
