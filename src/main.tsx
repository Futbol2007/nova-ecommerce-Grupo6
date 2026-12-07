import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './styles/global.css'
import App from './app/App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Grupo 4: el router envuelve toda la app para que las rutas y los enlaces funcionen en cualquier vista. */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
