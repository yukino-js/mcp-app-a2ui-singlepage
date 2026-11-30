import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DeckApp } from './deck-app'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DeckApp />
  </StrictMode>,
)
