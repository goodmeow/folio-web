import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@goodmeow-prj/folio-ui-prj/styles.css'
import '@goodmeow-prj/folio-ui-prj/base.css'
import './styles/docs.css'
import './styles/showcase.css'
import './styles/kpi.css'
import { App } from './App'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Folio docs root element #root was not found')
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
