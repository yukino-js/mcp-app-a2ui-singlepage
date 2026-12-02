import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DeckApp } from './deck-app'
import { initThemeIcon } from './lib/favicon'
import './index.css'

initThemeIcon()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DeckApp />
  </StrictMode>,
)
